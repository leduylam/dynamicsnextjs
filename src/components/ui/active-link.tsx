import { usePathname } from "next/navigation";
import Link from "next/link";

const ActiveLink = ({
  children,
  className,
  activeClassName,
  href,
  ...props
}: React.ComponentProps<typeof Link> & { activeClassName?: string }) => {
  const pathname = usePathname();
  const isActive = pathname === href;

  return (
    <Link
      href={href}
      className={`${className} ${isActive ? activeClassName : ""}`}
      {...props}
    >
      {children}
    </Link>
  );
};

export default ActiveLink;
