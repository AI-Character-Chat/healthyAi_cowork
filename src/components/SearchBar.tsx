'use client';

import { useState, useEffect } from 'react';

interface SearchBarProps {
  onSearch: (keyword: string) => void;
  isLoading: boolean;
  popularKeywords: string[];
}

export default function SearchBar({ onSearch, isLoading, popularKeywords }: SearchBarProps) {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handleKeywordClick = (keyword: string) => {
    setQuery(keyword);
    onSearch(keyword);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className={`
          flex items-center bg-white rounded-full border-2 transition-all duration-300
          ${isFocused ? 'border-emerald-500 shadow-lg shadow-emerald-100' : 'border-gray-200 shadow-md'}
        `}>
          {/* 검색 아이콘 */}
          <div className="pl-5 pr-2 text-gray-400">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            placeholder="제품명이나 성분을 입력하세요"
            className="flex-1 py-4 px-2 text-lg text-gray-800 bg-transparent outline-none placeholder-gray-400"
          />
          
          <button
            type="submit"
            disabled={isLoading || !query.trim()}
            className={`
              mr-2 px-6 py-2.5 rounded-full font-medium text-white transition-all duration-200
              ${isLoading || !query.trim()
                ? 'bg-gray-300 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-600 active:scale-95'
              }
            `}
          >
            {isLoading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                분석중
              </span>
            ) : '검색'}
          </button>
        </div>
      </form>

      {/* 인기 검색어 */}
      <div className="mt-4 flex flex-wrap justify-center gap-2">
        <span className="text-sm text-gray-500 mr-1">인기:</span>
        {popularKeywords.map((keyword) => (
          <button
            key={keyword}
            onClick={() => handleKeywordClick(keyword)}
            className="px-3 py-1 text-sm bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-600 rounded-full transition-colors duration-200"
          >
            {keyword}
          </button>
        ))}
      </div>
    </div>
  );
}
