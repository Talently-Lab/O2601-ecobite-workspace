import "./Footer.css";

const SOCIAL_LINKS = [
  { name: "LinkedIn", icon: "fa-brands fa-linkedin" },
  { name: "Facebook", icon: "fa-brands fa-facebook" },
  { name: "Instagram", icon: "fa-brands fa-instagram" },
  { name: "TikTok", icon: "fa-brands fa-tiktok" },
  { name: "Mail", icon: "fa-solid fa-envelope" },
  { name: "WhatsApp", icon: "fa-brands fa-whatsapp" },
];

function Footer() {
  const handlePreventNav = (e) => {
    e.preventDefault();
  };

  return (
    <footer className="footer">
      <nav className="footer__social" aria-label="Redes sociales">
        {SOCIAL_LINKS.map((item) => (
          <a
            key={item.name}
            href={`#${item.name.toLowerCase()}`}
            className="footer__social-link"
            onClick={handlePreventNav}
          >
            <i className={item.icon} aria-hidden="true" />
            <span>{item.name}</span>
          </a>
        ))}
      </nav>
    </footer>
  );
}

export default Footer;