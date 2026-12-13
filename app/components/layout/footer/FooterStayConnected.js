import { FacebookIcon, InstagramIcon } from "../../common/Icons";

const socials = [
  {
    label: "Instagram",
    href: "https://www.instagram.com/k.collection1._/",
    Icon: InstagramIcon,
  },
  {
    label: "Facebook",
    href: "https://www.facebook.com/share/1DJ8vjt6Qm/",
    Icon: FacebookIcon,
  },
];

export default function FooterStayConnected() {
  return (
    <div className="col-span-2 lg:col-span-1">
      <h3 className="mb-5 font-sans text-[0.72rem] font-medium uppercase tracking-[0.24em]">
        Stay Connected
      </h3>
      <p className="max-w-xs text-[0.92rem] leading-relaxed text-espresso/75">
        Follow our journey for styling ideas, behind-the-scenes and exclusive
        previews.
      </p>
      <ul className="mt-5 flex items-center gap-1.5">
        {socials.map(({ label, href, Icon }) => (
          <li key={label}>
            <a
              href={href}
              aria-label={label}
              className="grid h-11 w-11 place-items-center rounded-full border border-espresso/15 transition-colors duration-300 hover:border-espresso hover:bg-espresso hover:text-cream"
            >
              <Icon className="h-[1.15rem] w-[1.15rem]" />
            </a>
          </li>
        ))}
      </ul>
      <a
        href="mailto:KCollection755@gmail.com"
        className="mt-5 inline-block text-[0.92rem] text-espresso/80 transition-colors duration-300 hover:text-[#B98E86]"
      >
        <span className="link-underline">KCollection755@gmail.com</span>
      </a>
    </div>
  );
}
