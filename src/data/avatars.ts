import React from 'react';

export interface ScholarAvatar {
  id: string;
  name: string;
  universe: 'marvel' | 'harry-potter';
  tagline: string;
  themeColor: string;
  badgeBg: string;
  borderStroke: string;
  iconName: string;
}

export const AVATAR_LIST: ScholarAvatar[] = [
  // --- MARVEL AVENGERS ---
  {
    id: 'iron-man',
    name: 'Iron Man',
    universe: 'marvel',
    tagline: 'Genius, Billionaire, Scholar',
    themeColor: '#E63946',
    badgeBg: 'linear-gradient(135deg, #780206 0%, #061161 100%)',
    borderStroke: '#FFD700',
    iconName: 'reactor',
  },
  {
    id: 'captain-america',
    name: 'Captain America',
    universe: 'marvel',
    tagline: 'Discipline & Resilience',
    themeColor: '#1D3557',
    badgeBg: 'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
    borderStroke: '#E63946',
    iconName: 'shield',
  },
  {
    id: 'thor',
    name: 'Thor Odinson',
    universe: 'marvel',
    tagline: 'God of Thunder & Power',
    themeColor: '#00B4D8',
    badgeBg: 'linear-gradient(135deg, #141E30 0%, #243B55 100%)',
    borderStroke: '#90E0EF',
    iconName: 'hammer',
  },
  {
    id: 'hulk',
    name: 'The Hulk',
    universe: 'marvel',
    tagline: 'Unstoppable Focus & Force',
    themeColor: '#2B9348',
    badgeBg: 'linear-gradient(135deg, #134E5E 0%, #71B280 100%)',
    borderStroke: '#55A630',
    iconName: 'fist',
  },
  {
    id: 'spider-man',
    name: 'Spider-Man',
    universe: 'marvel',
    tagline: 'Great Power, Great Study Ethics',
    themeColor: '#D90429',
    badgeBg: 'linear-gradient(135deg, #ED213A 0%, #93291E 100%)',
    borderStroke: '#EF233C',
    iconName: 'spider',
  },
  {
    id: 'doctor-strange',
    name: 'Doctor Strange',
    universe: 'marvel',
    tagline: 'Master of the Mystic Arts',
    themeColor: '#F77F00',
    badgeBg: 'linear-gradient(135deg, #4A0E4E 0%, #2E0854 100%)',
    borderStroke: '#FFB703',
    iconName: 'mystic',
  },
  {
    id: 'black-panther',
    name: 'Black Panther',
    universe: 'marvel',
    tagline: 'King of Wakandan Wisdom',
    themeColor: '#7209B7',
    badgeBg: 'linear-gradient(135deg, #0F0C29 0%, #302B63 50%, #24243E 100%)',
    borderStroke: '#9D4EDD',
    iconName: 'claw',
  },
  {
    id: 'scarlet-witch',
    name: 'Scarlet Witch',
    universe: 'marvel',
    tagline: 'Reality-Bending Intuition',
    themeColor: '#C1121F',
    badgeBg: 'linear-gradient(135deg, #3A0007 0%, #800E13 100%)',
    borderStroke: '#E01E37',
    iconName: 'magic-hex',
  },
  {
    id: 'black-widow',
    name: 'Black Widow',
    universe: 'marvel',
    tagline: 'Precision & Tactical Mind',
    themeColor: '#E01E37',
    badgeBg: 'linear-gradient(135deg, #111111 0%, #434343 100%)',
    borderStroke: '#D90429',
    iconName: 'hourglass',
  },
  {
    id: 'hawkeye',
    name: 'Hawkeye',
    universe: 'marvel',
    tagline: '100% Accuracy on Every Test',
    themeColor: '#7209B7',
    badgeBg: 'linear-gradient(135deg, #23074d 0%, #cc5333 100%)',
    borderStroke: '#B5179E',
    iconName: 'bow',
  },

  // --- HARRY POTTER GOLDEN TRIO ---
  {
    id: 'harry-potter',
    name: 'Harry Potter',
    universe: 'harry-potter',
    tagline: 'The Boy Who Conquered Exams',
    themeColor: '#D62828',
    badgeBg: 'linear-gradient(135deg, #740001 0%, #AE0001 50%, #EEBA30 100%)',
    borderStroke: '#EEBA30',
    iconName: 'lightning-glasses',
  },
  {
    id: 'hermione-granger',
    name: 'Hermione Granger',
    universe: 'harry-potter',
    tagline: 'Top of Every Subject, Always',
    themeColor: '#F77F00',
    badgeBg: 'linear-gradient(135deg, #5C1D24 0%, #8C1D40 100%)',
    borderStroke: '#F4D03F',
    iconName: 'book-wand',
  },
  {
    id: 'ron-weasley',
    name: 'Ron Weasley',
    universe: 'harry-potter',
    tagline: 'Loyal Friend & Chess Master',
    themeColor: '#E85D04',
    badgeBg: 'linear-gradient(135deg, #8B3A12 0%, #D05315 100%)',
    borderStroke: '#F39A59',
    iconName: 'knight-chess',
  },
];

export function getAvatarById(id?: string | null): ScholarAvatar {
  if (!id) return AVATAR_LIST[0];
  const found = AVATAR_LIST.find((a) => a.id === id);
  return found || AVATAR_LIST[0];
}
