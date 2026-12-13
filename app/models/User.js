import "server-only";
import { ObjectId } from "mongodb";
import { getDatabase, getMongoClient } from "../lib/mongodb";

const globalForUsers = globalThis;
const COLLECTION_PROMISE_KEY = "__kCollectionUsersCollectionPromise";
const ADMIN_ROLE_LOCK_ID = "admin-role-mutations";

async function getUsersCollection() {
  if (!globalForUsers[COLLECTION_PROMISE_KEY]) {
    const collectionPromise = (async () => {
      const database = await getDatabase();
      const users = database.collection("users");
      await users.createIndex(
        { email: 1 },
        { unique: true, name: "email_unique" },
      );
      await users.updateMany(
        { role: { $nin: ["admin", "customer"] } },
        { $set: { role: "customer" } },
      );
      return users;
    })();

    globalForUsers[COLLECTION_PROMISE_KEY] = collectionPromise;

    void collectionPromise.catch(() => {
      if (globalForUsers[COLLECTION_PROMISE_KEY] === collectionPromise) {
        delete globalForUsers[COLLECTION_PROMISE_KEY];
      }
    });
  }

  return globalForUsers[COLLECTION_PROMISE_KEY];
}

export function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export async function findUserByEmail(email) {
  const users = await getUsersCollection();
  return users.findOne({ email: normalizeEmail(email) });
}

export async function findUserById(id) {
  if (typeof id !== "string" || !ObjectId.isValid(id)) {
    return null;
  }

  const users = await getUsersCollection();
  return users.findOne({ _id: new ObjectId(id) });
}

export async function createUser({ name, email, passwordHash }) {
  if (typeof passwordHash !== "string" || !passwordHash.startsWith("scrypt$")) {
    throw new Error("A hashed password is required to create a user.");
  }

  const users = await getUsersCollection();
  const now = new Date();
  const document = {
    name: name.trim(),
    email: normalizeEmail(email),
    password: passwordHash,
    role: "customer",
    authVersion: 0,
    createdAt: now,
    updatedAt: now,
  };
  const result = await users.insertOne(document);

  return { ...document, _id: result.insertedId };
}

export async function listAdmins() {
  const users = await getUsersCollection();
  const admins = await users
    .find({ role: "admin" }, { projection: { email: 1 } })
    .sort({ email: 1 })
    .toArray();

  return admins.map((admin) => ({
    id: admin._id.toString(),
    email: admin.email,
  }));
}

async function getAdminRoleMutationContext() {
  const [users, database, client] = await Promise.all([
    getUsersCollection(),
    getDatabase(),
    getMongoClient(),
  ]);
  const locks = await ensureAdminRoleLock(database);
  return { users, locks, client };
}

async function acquireAdminRoleMutation(locks, session) {
  const result = await locks.updateOne(
    { _id: ADMIN_ROLE_LOCK_ID },
    { $inc: { revision: 1 } },
    { session },
  );
  if (result.matchedCount !== 1) {
    throw new Error("Admin role mutation lock is unavailable.");
  }
}

export async function promoteCustomerToAdmin(email, actingAdminId) {
  if (!ObjectId.isValid(actingAdminId)) {
    return { status: "actorNotAdmin" };
  }

  const normalizedEmail = normalizeEmail(email);
  const { users, locks, client } = await getAdminRoleMutationContext();
  const session = client.startSession();
  let outcome;

  try {
    await session.withTransaction(async () => {
      outcome = undefined;
      await acquireAdminRoleMutation(locks, session);

      const actor = await users.findOne(
        { _id: new ObjectId(actingAdminId), role: "admin" },
        { session, projection: { _id: 1 } },
      );
      if (!actor) {
        outcome = { status: "actorNotAdmin" };
        return;
      }

      const target = await users.findOne(
        { email: normalizedEmail },
        { session, projection: { role: 1 } },
      );
      if (!target) {
        outcome = { status: "notFound" };
        return;
      }
      if (target.role === "admin") {
        outcome = { status: "alreadyAdmin" };
        return;
      }
      if (target.role !== "customer") {
        outcome = { status: "notCustomer" };
        return;
      }

      const result = await users.updateOne(
        { _id: target._id, role: "customer" },
        {
          $set: { role: "admin", updatedAt: new Date() },
          $inc: { authVersion: 1 },
        },
        { session },
      );
      outcome = result.matchedCount === 1
        ? { status: "promoted" }
        : { status: "notCustomer" };
    });
    return outcome;
  } finally {
    await session.endSession();
  }
}

async function ensureAdminRoleLock(database) {
  const locks = database.collection("adminRoleMutationLocks");
  try {
    await locks.updateOne(
      { _id: ADMIN_ROLE_LOCK_ID },
      { $setOnInsert: { revision: 0, createdAt: new Date() } },
      { upsert: true },
    );
  } catch (error) {
    if (error?.code !== 11000) throw error;
    const lock = await locks.findOne({ _id: ADMIN_ROLE_LOCK_ID });
    if (!lock) throw error;
  }
  return locks;
}

export async function demoteAdminToCustomer(userId, actingAdminId) {
  if (!ObjectId.isValid(userId) || !ObjectId.isValid(actingAdminId)) {
    return { status: "notFound" };
  }
  if (userId.toLowerCase() === actingAdminId.toLowerCase()) {
    return { status: "self" };
  }

  const { users, locks, client } = await getAdminRoleMutationContext();
  const session = client.startSession();
  let outcome;

  try {
    await session.withTransaction(async () => {
      outcome = undefined;
      await acquireAdminRoleMutation(locks, session);

      const actor = await users.findOne(
        { _id: new ObjectId(actingAdminId), role: "admin" },
        { session, projection: { _id: 1 } },
      );
      if (!actor) {
        outcome = { status: "actorNotAdmin" };
        return;
      }

      const id = new ObjectId(userId);
      const target = await users.findOne(
        { _id: id },
        { session, projection: { role: 1 } },
      );
      if (!target) {
        outcome = { status: "notFound" };
        return;
      }
      if (target.role !== "admin") {
        outcome = { status: "notAdmin" };
        return;
      }

      const adminCount = await users.countDocuments(
        { role: "admin" },
        { session },
      );
      if (adminCount <= 1) {
        outcome = { status: "lastAdmin" };
        return;
      }

      const result = await users.updateOne(
        { _id: id, role: "admin" },
        {
          $set: { role: "customer", updatedAt: new Date() },
          $inc: { authVersion: 1 },
        },
        { session },
      );
      outcome = result.matchedCount === 1
        ? { status: "demoted" }
        : { status: "notAdmin" };
    });
    return outcome;
  } finally {
    await session.endSession();
  }
}

export function toSafeUser(user) {
  if (!user) return null;

  return {
    _id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

async function updateUserCommerce(userId, update) {
  if (typeof userId !== "string" || !ObjectId.isValid(userId)) {
    return null;
  }

  const users = await getUsersCollection();
  const result = await users.updateOne(
    { _id: new ObjectId(userId) },
    [{ $set: update }],
  );
  return result.matchedCount ? findUserById(userId) : null;
}

export function addItemToUserBag(userId, item) {
  const items = { $ifNull: ["$bag", []] };
  const matchingItems = {
    $filter: {
      input: items,
      as: "item",
      cond: { $eq: ["$$item.productId", item.productId] },
    },
  };

  return updateUserCommerce(userId, {
    bag: {
      $let: {
        vars: { items, matchingItems },
        in: {
          $cond: [
            { $gt: [{ $size: "$$matchingItems" }, 0] },
            {
              $map: {
                input: "$$items",
                as: "item",
                in: {
                  $cond: [
                    { $eq: ["$$item.productId", item.productId] },
                    {
                      $mergeObjects: [
                        "$$item",
                        {
                          quantity: {
                            $min: [
                              20,
                              { $add: ["$$item.quantity", item.quantity] },
                            ],
                          },
                        },
                      ],
                    },
                    "$$item",
                  ],
                },
              },
            },
            { $concatArrays: ["$$items", [{ $literal: item }]] },
          ],
        },
      },
    },
  });
}

export function setUserBagQuantity(userId, productId, quantity) {
  const remainingItems = {
    $filter: {
      input: { $ifNull: ["$bag", []] },
      as: "item",
      cond: { $ne: ["$$item.productId", productId] },
    },
  };

  return updateUserCommerce(userId, {
    bag:
      quantity === 0
        ? remainingItems
        : {
            $map: {
              input: { $ifNull: ["$bag", []] },
              as: "item",
              in: {
                $cond: [
                  { $eq: ["$$item.productId", productId] },
                  { $mergeObjects: ["$$item", { quantity }] },
                  "$$item",
                ],
              },
            },
          },
  });
}

export function removeItemFromUserBag(userId, productId) {
  return updateUserCommerce(userId, {
    bag: {
      $filter: {
        input: { $ifNull: ["$bag", []] },
        as: "item",
        cond: { $ne: ["$$item.productId", productId] },
      },
    },
  });
}

export function addProductToUserWishlist(userId, productId) {
  return updateUserCommerce(userId, {
    wishlist: {
      $let: {
        vars: { items: { $ifNull: ["$wishlist", []] } },
        in: {
          $cond: [
            { $in: [productId, "$$items"] },
            "$$items",
            { $concatArrays: ["$$items", [productId]] },
          ],
        },
      },
    },
  });
}

export function removeProductFromUserWishlist(userId, productId) {
  return updateUserCommerce(userId, {
    wishlist: {
      $filter: {
        input: { $ifNull: ["$wishlist", []] },
        as: "item",
        cond: { $ne: ["$$item", productId] },
      },
    },
  });
}
