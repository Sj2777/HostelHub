"use client";

import Link from 'next/link';
import { Facebook, Twitter, Instagram, Linkedin, GraduationCap, MapPin, Mail, Phone, Heart } from 'lucide-react';

export default function Footer() {
    return (
        <footer className="bg-card text-foreground pt-24 pb-12 overflow-hidden relative border-t border-border">
            {/* Background Accent */}
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-[100px] -z-0" />

            <div className="max-w-7xl mx-auto px-6 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-16 mb-20">
                    {/* Brand column */}
                    <div className="space-y-8">
                        <Link href="/" className="flex items-center gap-2 group">
                            <div className="bg-gradient-to-br from-primary to-secondary text-white p-2.5 rounded-2xl group-hover:scale-110 transition-transform shadow-lg">
                                <GraduationCap size={28} strokeWidth={2.5} />
                            </div>
                            <span className="text-3xl font-black tracking-tight">
                                Hostel<span className="text-primary">Hub</span>.
                            </span>
                        </Link>
                        <p className="text-muted-foreground text-lg leading-relaxed font-medium">
                            Empowering university campus life through seamless, verified, and community-driven housing solutions.
                        </p>
                        <div className="flex gap-4">
                            {[Facebook, Twitter, Instagram, Linkedin].map((Icon, i) => (
                                <a key={i} href="#" className="w-12 h-12 bg-muted/30 border border-border rounded-2xl flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:-translate-y-1 transition-all duration-300">
                                    <Icon size={20} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Quick Links */}
                    <div>
                        <h4 className="text-xl font-black mb-8 tracking-tight">Ecosystem</h4>
                        <ul className="space-y-4 text-muted-foreground font-bold">
                            <li><Link href="/search" className="hover:text-primary transition-colors flex items-center gap-2">Find a Room</Link></li>
                            <li><Link href="/auth/signup?role=Warden" className="hover:text-primary transition-colors">List Your Block</Link></li>
                            <li><Link href="/dashboard" className="hover:text-primary transition-colors">Student Portal</Link></li>
                            <li><Link href="/admin" className="hover:text-primary transition-colors">Safety Verification</Link></li>
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h4 className="text-xl font-black mb-8 tracking-tight">Support</h4>
                        <ul className="space-y-4 text-muted-foreground font-bold">
                            <li><Link href="#" className="hover:text-primary transition-colors">Help Center</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Guidelines</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                            <li><Link href="#" className="hover:text-primary transition-colors">Contact Admin</Link></li>
                        </ul>
                    </div>

                    {/* Contact Info */}
                    <div>
                        <h4 className="text-xl font-black mb-8 tracking-tight">Headquarters</h4>
                        <ul className="space-y-6">
                            <li className="flex items-start gap-4">
                                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary flex-shrink-0">
                                    <MapPin size={20} />
                                </div>
                                <span className="text-muted-foreground font-medium">Central Admin Block, North Campus University, 110007</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-secondary/10 rounded-xl flex items-center justify-center text-secondary flex-shrink-0">
                                    <Mail size={20} />
                                </div>
                                <span className="text-muted-foreground font-medium tracking-tight">admin@hostelhub.edu</span>
                            </li>
                            <li className="flex items-center gap-4">
                                <div className="w-10 h-10 bg-accent/10 rounded-xl flex items-center justify-center text-accent flex-shrink-0">
                                    <Phone size={20} />
                                </div>
                                <span className="text-muted-foreground font-medium">+91 1800-HOSTEL</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="pt-12 border-t border-border flex flex-col md:flex-row justify-between items-center gap-8">
                    <p className="text-sm font-bold text-muted-foreground tracking-widest uppercase">
                        &copy; {new Date().getFullYear()} HostelHub Infrastructure.
                    </p>
                    <div className="flex items-center gap-2 text-sm font-bold text-muted-foreground/50 uppercase tracking-widest">
                        Crafted with <Heart size={14} className="text-destructive animate-pulse" fill="currentColor" /> for Students
                    </div>
                    <div className="flex gap-8 text-xs font-black text-muted-foreground hover:text-foreground transition-colors uppercase tracking-widest cursor-pointer">
                        <span>Status</span>
                        <span>Uptime</span>
                        <span>Legal</span>
                    </div>
                </div>
            </div>
        </footer>
    );
}
