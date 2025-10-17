'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useCart } from '../app/contexts/CartContext';
import { createClientComponentClient } from '@supabase/auth-helpers-nextjs';
import type { Session } from '@supabase/supabase-js';
import SearchBar from './SearchBar';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { cartCount } = useCart();
  const [session, setSession] = useState<Session | null>(null);
  const supabase = createClientComponentClient();

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
    };

    getSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase.auth]);

  return (
    <header className="bg-white shadow-lg sticky top-0 z-50">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top row */}
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-3xl font-bold text-orange-500">
              Gajak
            </Link>
          </div>

          {/* Search Bar (hidden on small screens) */}
          <div className="hidden md:flex flex-1 justify-center px-8">
            <SearchBar />
          </div>

          {/* Icons and Mobile Menu Button */}
          <div className="flex items-center justify-end">
            <div className="flex items-center space-x-4">
              <Link href="/cart" className="relative text-gray-600 hover:text-orange-500 p-2 rounded-full hover:bg-gray-100">
                <svg className="h-7 w-7" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path>
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-0 right-0 h-5 w-5 rounded-full bg-orange-500 text-white text-xs flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
              <Link href="/profile" className="text-gray-600 hover:text-orange-500 p-2 rounded-full hover:bg-gray-100">
                <svg className="h-7 w-7" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24" stroke="currentColor">
                  <path d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path>
                </svg>
              </Link>
            </div>
            {/* Mobile menu button */}
            <div className="md:hidden flex items-center ml-4">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-orange-500 hover:bg-gray-100 focus:outline-none">
                <svg className="h-6 w-6" stroke="currentColor" fill="none" viewBox="0 0 24 24">
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Search Bar for small screens */}
        <div className="md:hidden pt-2 pb-4">
            <SearchBar />
        </div>

        {/* Mobile Menu */}
        {/* <nav className={`md:hidden ${isMenuOpen ? 'block' : 'hidden'} py-4`}> */}
        <nav className={`md:flex md:justify-center md:space-x-8 py-3 border-t border-gray-200 ${isMenuOpen ? 'block' : 'hidden'}`}>
        <div className={`flex flex-col md:flex-row items-center md:space-x-8 ${isMenuOpen ? 'space-y-4 py-4' : ''}`}>
            <Link href="/" className="text-gray-700 hover:text-orange-500 font-medium">Home</Link>
            <Link href="/products" className="text-gray-700 hover:text-orange-500 font-medium">Products</Link>
            <Link href="/about" className="text-gray-700 hover:text-orange-500 font-medium">About Us</Link>
            <Link href="/contact" className="text-gray-700 hover:text-orange-500 font-medium">Contact</Link>
            {session && <Link href="/profile/orders" className="text-gray-700 hover:text-orange-500 font-medium">My Orders</Link>}
        </div>
        </nav>
      </div>
    </header>
  );
};

export default Navbar;
