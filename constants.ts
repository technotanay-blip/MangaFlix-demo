
import { Manga, Chapter } from './types';

export const GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Horror', 
  'Isekai', 'Psychological', 'Romance', 'Sci-Fi', 'Slice of Life', 'Sports'
];

export const MOCK_MANGA: Manga[] = [
  {
    id: '1',
    title: 'Solo Leveling: Arise',
    description: 'In a world where hunters, humans who possess magical abilities, must battle deadly monsters to protect the human race from certain annihilation, a notoriously weak hunter named Sung Jinwoo finds himself in a seemingly endless struggle for survival.',
    coverImage: 'https://picsum.photos/seed/manga1/400/600',
    type: 'Manhwa',
    status: 'Ongoing',
    genres: ['Action', 'Fantasy', 'Adventure'],
    rating: 4.9,
    views: 1250000,
    author: 'Chugong',
    artist: 'DUBU',
    releaseYear: 2018,
    isHot: true
  },
  {
    id: '2',
    title: 'Tower of God',
    description: 'What do you desire? Fortune? Glory? Power? Revenge? Or something that surpasses all others? Whatever you desire, "that" is here. At the top of the Tower.',
    coverImage: 'https://picsum.photos/seed/manga2/400/600',
    type: 'Manhwa',
    status: 'Ongoing',
    genres: ['Fantasy', 'Action', 'Drama'],
    rating: 4.7,
    views: 890000,
    author: 'SIU',
    artist: 'SIU',
    releaseYear: 2010,
    isHot: true
  },
  {
    id: '3',
    title: 'One Piece',
    description: 'Gol D. Roger was known as the "Pirate King," the strongest and most infamous being to have sailed the Grand Line.',
    coverImage: 'https://picsum.photos/seed/manga3/400/600',
    type: 'Manga',
    status: 'Ongoing',
    genres: ['Adventure', 'Action', 'Comedy'],
    rating: 4.9,
    views: 5000000,
    author: 'Eiichiro Oda',
    artist: 'Eiichiro Oda',
    releaseYear: 1997,
    isNew: false
  },
  {
    id: '4',
    title: 'My Hero Academia',
    description: 'What is a hero? For Izuku Midoriya, the answer to that question has always been simple: "Everything I want to be!"',
    coverImage: 'https://picsum.photos/seed/manga4/400/600',
    type: 'Manga',
    status: 'Completed',
    genres: ['Action', 'Comedy', 'School'],
    rating: 4.6,
    views: 2100000,
    author: 'Kohei Horikoshi',
    artist: 'Kohei Horikoshi',
    releaseYear: 2014,
    isNew: false
  },
  {
    id: '5',
    title: 'The Beginning After The End',
    description: 'King Grey has unrivaled strength, wealth, and prestige in a world governed by martial ability. However, solitude lingers closely behind those with great power.',
    coverImage: 'https://picsum.photos/seed/manga5/400/600',
    type: 'Manhwa',
    status: 'Ongoing',
    genres: ['Isekai', 'Fantasy', 'Action'],
    rating: 4.8,
    views: 750000,
    author: 'TurtleMe',
    artist: 'Fuyuki23',
    releaseYear: 2018,
    isHot: true,
    isNew: true
  }
];

export const MOCK_CHAPTERS: Chapter[] = [
  {
    id: 'c1',
    mangaId: '1',
    number: 1,
    title: 'The Unbeatable Weakest',
    releaseDate: '2023-10-01',
    images: Array.from({ length: 10 }, (_, i) => `https://picsum.photos/seed/chap1_${i}/800/1200`),
    isPremium: false,
    coinCost: 0
  },
  {
    id: 'c2',
    mangaId: '1',
    number: 2,
    title: 'Double Dungeon',
    releaseDate: '2023-10-05',
    images: Array.from({ length: 10 }, (_, i) => `https://picsum.photos/seed/chap2_${i}/800/1200`),
    isPremium: false,
    coinCost: 0
  },
  {
    id: 'c3',
    mangaId: '1',
    number: 3,
    title: 'Sacrifice',
    releaseDate: '2023-10-10',
    images: Array.from({ length: 10 }, (_, i) => `https://picsum.photos/seed/chap3_${i}/800/1200`),
    isPremium: true,
    coinCost: 10
  }
];
