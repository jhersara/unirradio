'use client'

import Link from 'next/link'
import Image from 'next/image'
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandYoutube,
  IconBrandTiktok,
} from '@tabler/icons-react'
import { footerContent } from '@/lib/data/homeContent'
import '@/styles/footer.css'

const SOCIAL_ICONS = {
  facebook: IconBrandFacebook,
  instagram: IconBrandInstagram,
  youtube: IconBrandYoutube,
  tiktok: IconBrandTiktok,
}

export default function Footer() {
  const { columns, socials } = footerContent

  return (
    <footer className="site-footer">
      <div className="footer-container">
        <div className="footer-brand">
          <Link href="/" className="footer-logo">
            <Image
              src="/logo_unirradio.png"
              alt="Unirradio"
              width={170}
              height={90}
            />
          </Link>

          <div className="footer-socials">
            {socials.map((social) => {
              const Icon = SOCIAL_ICONS[social.icon]
              if (!Icon) return null
              return (
                <a
                  key={social.icon}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.icon}
                  className="footer-social-btn"
                >
                  <Icon size={18} stroke={1.8} />
                </a>
              )
            })}
          </div>
        </div>

        <nav className="footer-columns">
          {columns.map((column) => (
            <div className="footer-column" key={column.title}>
              <h3>{column.title}</h3>
              <ul>
                {column.links.map((link) => (
                  <li key={link.label}>
                    {link.isExternal ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.label}
                      </a>
                    ) : (
                      <Link href={link.href}>{link.label}</Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <p className="footer-copy">
        © {new Date().getFullYear()} Unirradio. Todos los derechos reservados.
      </p>
    </footer>
  )
}
