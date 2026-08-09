'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { IconMenu2, IconX } from '@tabler/icons-react'
import '@/styles/UI.css'

import React from 'react'
import { usePathname } from 'next/navigation'

export default function NavBar() {
    const pathname = usePathname()
    const [open, setOpen] = useState(false)

    const menuItems = [
        { title: "Inicio",         href: "/" },
        { title: "Sobre Nosotros", href: "/abaut"},
        { title: "Radios",         href: "/radios" },
        { title: "Programacion",   href: "/programacion" },
        { title: "Podcast",        href: "/potcast" },
        { title: "Contacto",       href: "/contacto" },
    ]

    const toggleMenu = () => setOpen(prev => !prev)
    const closeMenu = () => setOpen(false)

    useEffect(() => {
        document.body.style.overflow = open ? "hidden" : "auto"
        return () => {
            document.body.style.overflow = "auto"
        }
    }, [open])

    useEffect(() => {
        setOpen(false)
    }, [pathname])

    useEffect(() => {
        const resize = () => {
            if (window.innerWidth > 992) setOpen(false)
        }
        window.addEventListener("resize", resize)
        return () => window.removeEventListener("resize", resize)
    }, [])

    return (
        <header className='navbar'>
            <div className="navbar-container">
                <Link href="/" className='logo'>
                    <Image
                        src='/logo_unirradio.png'
                        alt='Unirradio'
                        width={150}
                        height={80}
                        priority
                    />
                </Link>

                {/* Menú Desktop */}
                <nav className="desktop-menu">
                    {menuItems.map((item) => (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={pathname === item.href ? "active-link" : ""}
                        >
                            {item.title}
                        </Link>
                    ))}
                </nav>

                <div className="actions">
                    <button className="live-btn">🔴 En vivo</button>
                    <button
                        className='mobile-btn'
                        onClick={toggleMenu}
                        aria-label="Abrir menú"
                    >
                        {open ? <IconX stroke={2.5} /> : <IconMenu2 stroke={2.5} />}
                    </button>
                </div>
            </div>

            <nav className={`mobile-menu ${open ? "active" : ""}`}>
                {menuItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={pathname === item.href ? "active-link" : ""}
                        onClick={closeMenu}
                    >
                        {item.title}
                    </Link>
                ))}
            </nav>
        </header>
    )
}