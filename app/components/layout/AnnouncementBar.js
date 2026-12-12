import Container from "../common/Container";
import { SparkleIcon, TruckIcon } from "../common/Icons";

// Edit the announcement copy here.
const LEFT_TEXT = "Free shipping on orders above $100";
const RIGHT_TEXT = "Welcome to our store!";

export default function AnnouncementBar() {
  return (
    <div className="bg-espresso text-cream">
      <Container className="flex h-10 items-center justify-center text-[0.7rem] tracking-[0.08em] sm:justify-between sm:text-xs">
        <p className="flex items-center gap-2.5">
          <TruckIcon className="h-4 w-4 shrink-0" />
          <span>{LEFT_TEXT}</span>
        </p>
        <p className="hidden items-center gap-2.5 sm:flex">
          <SparkleIcon className="h-3.5 w-3.5 shrink-0" />
          <span>{RIGHT_TEXT}</span>
        </p>
      </Container>
    </div>
  );
}
