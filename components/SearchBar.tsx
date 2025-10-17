"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, Loader2, SearchX } from "lucide-react";
import { Input } from "@/components/ui/input";
import SearchDropdown from "./SearchDropdown";
import { Product } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";

const SearchBar = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<
    Pick<Product, "name" | "slug" | "image_url">[]
  >([]);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Clear search on route change
  useEffect(() => {
    setQuery("");
    setResults([]);
    setIsFocused(false);
  }, [pathname]);

  const fetchResults = useCallback(async (searchQuery: string) => {
    if (searchQuery.length < 2) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const response = await fetch(
        `/api/search?q=${encodeURIComponent(searchQuery)}`
      );
      if (response.ok) {
        const data = await response.json();
        setResults(data);
      } else {
        setResults([]);
      }
    } catch (error) {
      console.error("Search failed:", error);
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const handler = setTimeout(() => {
      fetchResults(query);
    }, 300); // 300ms debounce delay

    return () => {
      clearTimeout(handler);
    };
  }, [query, fetchResults]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchRef.current &&
        !searchRef.current.contains(event.target as Node)
      ) {
        setIsFocused(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleClear = () => {
    setQuery("");
    setResults([]);
  };

  const showDropdown = isFocused && query.length > 1;

  return (
    <div ref={searchRef} className="relative w-full md:w-64 lg:w-80">
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 pointer-events-none" />
        <Input
          type="text"
          placeholder="Search products..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          className="pl-11 pr-10 w-full rounded-full border-gray-200 focus:border-orange-400 focus:ring-orange-400"
        />
        <AnimatePresence>
          {isLoading ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <Loader2 className="h-5 w-5 text-gray-400 animate-spin" />
            </motion.div>
          ) : (
            query && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.5 }}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                <button
                  onClick={handleClear}
                  className="p-1 rounded-full hover:bg-gray-100"
                >
                  <X className="h-4 w-4 text-gray-500 hover:text-gray-800" />
                </button>
              </motion.div>
            )
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {showDropdown && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="absolute top-full w-full md:-ml-28 md:w-[30rem] mt-2 bg-white rounded-xl shadow-lg border border-gray-100 z-50 overflow-hidden"
          >
              {isLoading && results.length === 0 ? (
                <div className="p-6 text-center text-gray-500 flex items-center justify-center">
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  <span>Searching...</span>
                </div>
              ) : !isLoading && results.length === 0 ? (
                <div className="p-6 text-center text-gray-500 flex flex-col items-center justify-center">
                  <SearchX className="h-8 w-8 mb-2 text-gray-400" />
                  <span className="font-semibold">No results found</span>
                  <span className="text-sm">Try a different search term.</span>
                </div>
              ) : (
                <SearchDropdown results={results} />
              )}

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
