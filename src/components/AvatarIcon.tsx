import React from 'react';
import { getAvatarById } from '../data/avatars';

interface AvatarIconProps {
  avatarId?: string | null;
  size?: number;
  className?: string;
  showBadge?: boolean;
}

export const AvatarIcon: React.FC<AvatarIconProps> = ({
  avatarId,
  size = 40,
  className = '',
  showBadge = true,
}) => {
  const avatar = getAvatarById(avatarId);

  const renderIconSvg = () => {
    switch (avatar.id) {
      // 1. IRON MAN
      case 'iron-man':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <defs>
              <radialGradient id="arcGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#E0FAFF" />
                <stop offset="40%" stopColor="#00F0FF" />
                <stop offset="100%" stopColor="#0077B6" />
              </radialGradient>
            </defs>
            {/* Mask Silhouette */}
            <path
              d="M25 22 C25 15, 75 15, 75 22 L82 52 C82 75, 58 88, 50 90 C42 88, 18 75, 18 52 Z"
              fill="#D90429"
              stroke="#FFB703"
              strokeWidth="4"
            />
            {/* Gold Faceplate */}
            <path
              d="M32 30 C32 25, 68 25, 68 30 L74 54 C72 70, 56 80, 50 82 C44 80, 28 70, 26 54 Z"
              fill="#FFB703"
            />
            {/* Eyes */}
            <polygon points="32,45 44,48 43,52 33,50" fill="#00F0FF" />
            <polygon points="68,45 56,48 57,52 67,50" fill="#00F0FF" />
            {/* Center mini Arc Reactor */}
            <circle cx="50" cy="65" r="7" fill="url(#arcGlow)" stroke="#FFF" strokeWidth="1.5" />
          </svg>
        );

      // 2. CAPTAIN AMERICA
      case 'captain-america':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Outer Red Ring */}
            <circle cx="50" cy="50" r="44" fill="#E63946" stroke="#FFFFFF" strokeWidth="2" />
            {/* White Ring */}
            <circle cx="50" cy="50" r="35" fill="#FFFFFF" />
            {/* Inner Red Ring */}
            <circle cx="50" cy="50" r="26" fill="#E63946" />
            {/* Blue Center */}
            <circle cx="50" cy="50" r="17" fill="#1D3557" />
            {/* White Star */}
            <polygon
              points="50,37 54,45 63,46 56,52 58,61 50,56 42,61 44,52 37,46 46,45"
              fill="#FFFFFF"
            />
          </svg>
        );

      // 3. THOR
      case 'thor':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Lightning bolt background */}
            <path d="M48 10 L58 35 L48 35 L56 65" stroke="#FFE600" strokeWidth="4" fill="none" strokeLinecap="round" />
            {/* Mjolnir Hammer head */}
            <rect x="25" y="28" width="50" height="30" rx="6" fill="#B0C4DE" stroke="#4682B4" strokeWidth="3" />
            {/* Hammer Nordic engravings */}
            <rect x="35" y="36" width="30" height="14" rx="2" fill="none" stroke="#4682B4" strokeWidth="2" strokeDasharray="3 2" />
            {/* Hammer Handle */}
            <rect x="46" y="58" width="8" height="28" rx="3" fill="#8B4513" stroke="#5C2C16" strokeWidth="2" />
            <line x1="46" y1="65" x2="54" y2="65" stroke="#D2B48C" strokeWidth="2" />
            <line x1="46" y1="73" x2="54" y2="73" stroke="#D2B48C" strokeWidth="2" />
            {/* Strap loop */}
            <path d="M48 86 C48 94, 56 94, 56 86" fill="none" stroke="#5C2C16" strokeWidth="2.5" />
          </svg>
        );

      // 4. HULK
      case 'hulk':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Big Green Hero Fist */}
            <circle cx="50" cy="50" r="42" fill="#2D6A4F" />
            {/* Fingers */}
            <rect x="28" y="25" width="11" height="26" rx="5" fill="#52B788" stroke="#1B4332" strokeWidth="2.5" />
            <rect x="39" y="22" width="11" height="29" rx="5" fill="#52B788" stroke="#1B4332" strokeWidth="2.5" />
            <rect x="50" y="22" width="11" height="29" rx="5" fill="#52B788" stroke="#1B4332" strokeWidth="2.5" />
            <rect x="61" y="25" width="11" height="26" rx="5" fill="#52B788" stroke="#1B4332" strokeWidth="2.5" />
            {/* Thumb */}
            <path d="M30 46 C30 58, 68 58, 68 46" fill="#74C69D" stroke="#1B4332" strokeWidth="3" />
            {/* Gamma energy sparks */}
            <circle cx="20" cy="30" r="3" fill="#95D5B2" />
            <circle cx="80" cy="35" r="3" fill="#95D5B2" />
          </svg>
        );

      // 5. SPIDER-MAN
      case 'spider-man':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Mask Head */}
            <ellipse cx="50" cy="50" rx="36" ry="40" fill="#E63946" stroke="#1D3557" strokeWidth="3" />
            {/* Web lines */}
            <line x1="50" y1="10" x2="50" y2="90" stroke="#111" strokeWidth="1.5" opacity="0.6" />
            <line x1="14" y1="50" x2="86" y2="50" stroke="#111" strokeWidth="1.5" opacity="0.6" />
            <ellipse cx="50" cy="50" rx="18" ry="20" fill="none" stroke="#111" strokeWidth="1.2" opacity="0.5" />
            <ellipse cx="50" cy="50" rx="28" ry="30" fill="none" stroke="#111" strokeWidth="1.2" opacity="0.5" />
            {/* Left Big Cartoon Eye */}
            <path d="M26 44 Q38 36 46 52 Q34 60 26 44 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
            {/* Right Big Cartoon Eye */}
            <path d="M74 44 Q62 36 54 52 Q66 60 74 44 Z" fill="#FFFFFF" stroke="#000000" strokeWidth="4" />
          </svg>
        );

      // 6. DOCTOR STRANGE
      case 'doctor-strange':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Eye of Agamotto Amulet */}
            <ellipse cx="50" cy="50" rx="40" ry="28" fill="#B38025" stroke="#FFE082" strokeWidth="3" />
            {/* Inner mystical rune ring */}
            <circle cx="50" cy="50" r="18" fill="#1B4931" stroke="#48CAE4" strokeWidth="2.5" />
            {/* Glowing Time Stone Green Center */}
            <circle cx="50" cy="50" r="10" fill="#00FF87" />
            {/* Mystical geometric lines */}
            <line x1="15" y1="50" x2="85" y2="50" stroke="#FFE082" strokeWidth="2" opacity="0.7" />
            <line x1="50" y1="26" x2="50" y2="74" stroke="#FFE082" strokeWidth="2" opacity="0.7" />
            <polygon points="50,36 60,50 50,64 40,50" fill="none" stroke="#FFFFFF" strokeWidth="2" />
          </svg>
        );

      // 7. BLACK PANTHER
      case 'black-panther':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Wakandan Mask Silhouette */}
            <path
              d="M30 18 L40 30 L60 30 L70 18 L80 40 L74 76 L50 90 L26 76 L20 40 Z"
              fill="#181824"
              stroke="#A855F7"
              strokeWidth="3.5"
            />
            {/* Vibranium Silver Teeth / Necklace */}
            <polygon points="36,70 42,80 40,70" fill="#E2E8F0" />
            <polygon points="44,72 50,84 48,72" fill="#E2E8F0" />
            <polygon points="52,72 50,84 56,72" fill="#E2E8F0" />
            <polygon points="60,70 58,80 64,70" fill="#E2E8F0" />
            {/* Purple Vibranium Glowing Eyes */}
            <polygon points="32,46 44,48 40,54 30,52" fill="#C084FC" />
            <polygon points="68,46 56,48 60,54 70,52" fill="#C084FC" />
          </svg>
        );

      // 8. SCARLET WITCH
      case 'scarlet-witch':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Chaos Magic background aura */}
            <circle cx="50" cy="50" r="42" fill="#7F092B" opacity="0.4" />
            {/* Wanda Tiara Crown */}
            <path
              d="M20 54 L34 32 L44 48 L50 24 L56 48 L66 32 L80 54 L74 62 L50 54 L26 62 Z"
              fill="#D90429"
              stroke="#FF4D6D"
              strokeWidth="2.5"
            />
            {/* Chaos Orb in center */}
            <circle cx="50" cy="68" r="9" fill="#FF0054" stroke="#FFF" strokeWidth="2" />
            <circle cx="50" cy="68" r="14" fill="none" stroke="#FF5488" strokeWidth="1.5" strokeDasharray="3 3" />
          </svg>
        );

      // 9. BLACK WIDOW
      case 'black-widow':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Dark Tactical Circle */}
            <circle cx="50" cy="50" r="42" fill="#1C1C1E" stroke="#3A3A3C" strokeWidth="3" />
            {/* Iconic Red Hourglass */}
            <polygon points="30,26 70,26 50,48" fill="#E63946" stroke="#FF758F" strokeWidth="1.5" />
            <polygon points="50,52 70,74 30,74" fill="#E63946" stroke="#FF758F" strokeWidth="1.5" />
            {/* Tactical batons */}
            <line x1="18" y1="18" x2="32" y2="32" stroke="#64D2FF" strokeWidth="3" strokeLinecap="round" />
            <line x1="82" y1="18" x2="68" y2="32" stroke="#64D2FF" strokeWidth="3" strokeLinecap="round" />
          </svg>
        );

      // 10. HAWKEYE
      case 'hawkeye':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="42" fill="#2E1065" stroke="#7E22CE" strokeWidth="3" />
            {/* Target rings */}
            <circle cx="50" cy="50" r="30" fill="none" stroke="#C084FC" strokeWidth="2" strokeDasharray="4 3" />
            <circle cx="50" cy="50" r="16" fill="none" stroke="#A855F7" strokeWidth="2" />
            {/* Arrow passing through */}
            <line x1="20" y1="80" x2="74" y2="26" stroke="#FBBF24" strokeWidth="4" strokeLinecap="round" />
            <polygon points="78,22 66,25 75,34" fill="#F59E0B" />
            {/* Fletching feathers */}
            <line x1="24" y1="76" x2="18" y2="72" stroke="#E9D5FF" strokeWidth="3" />
            <line x1="28" y1="80" x2="22" y2="76" stroke="#E9D5FF" strokeWidth="3" />
          </svg>
        );

      // 11. HARRY POTTER
      case 'harry-potter':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Gryffindor Burgundy/Gold Background */}
            <circle cx="50" cy="50" r="42" fill="#740001" stroke="#EEBA30" strokeWidth="3.5" />
            {/* Golden Lightning Bolt Scar */}
            <path
              d="M52 18 L44 32 L52 32 L46 44"
              fill="none"
              stroke="#FFD700"
              strokeWidth="3.5"
              strokeLinecap="round"
              strokeLinejoin="miter"
            />
            {/* Iconic Round Glasses */}
            <circle cx="34" cy="56" r="14" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <circle cx="66" cy="56" r="14" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
            <line x1="48" y1="56" x2="52" y2="56" stroke="#FFFFFF" strokeWidth="3" />
            {/* Glass shine reflection */}
            <line x1="30" y1="50" x2="38" y2="62" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.6" />
            <line x1="62" y1="50" x2="70" y2="62" stroke="#FFFFFF" strokeWidth="1.8" opacity="0.6" />
            {/* Gryffindor Scarf stripe at bottom */}
            <path d="M26 80 Q50 92 74 80" stroke="#EEBA30" strokeWidth="4" fill="none" strokeLinecap="round" />
          </svg>
        );

      // 12. HERMIONE GRANGER
      case 'hermione-granger':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Warm Scholarly Rose/Crimson Background */}
            <circle cx="50" cy="50" r="42" fill="#581845" stroke="#F4D03F" strokeWidth="3" />
            {/* Magic Spell Book */}
            <path
              d="M26 38 Q50 32 50 38 Q50 32 74 38 L74 68 Q50 62 50 68 Q50 62 26 68 Z"
              fill="#FDF0D5"
              stroke="#6B1D2F"
              strokeWidth="2.5"
            />
            <line x1="50" y1="36" x2="50" y2="68" stroke="#6B1D2F" strokeWidth="2.5" />
            {/* Book Bookmark */}
            <path d="M50 40 L50 74 L46 70 L42 74 L42 40" fill="#E63946" />
            {/* Wand Sparkle */}
            <line x1="68" y1="26" x2="82" y2="16" stroke="#C49756" strokeWidth="3" strokeLinecap="round" />
            <polygon points="84,14 86,18 90,16 86,20 84,24 82,20 78,16 82,18" fill="#FFD700" />
            {/* Little Magic Stars */}
            <circle cx="28" cy="24" r="2.5" fill="#FFEAA7" />
            <circle cx="34" cy="18" r="1.5" fill="#FFEAA7" />
          </svg>
        );

      // 13. RON WEASLEY
      case 'ron-weasley':
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {/* Ginger/Warm Amber Gryffindor Background */}
            <circle cx="50" cy="50" r="42" fill="#9A3412" stroke="#FDBA74" strokeWidth="3" />
            {/* Wizard Chess Knight */}
            <path
              d="M40 76 L60 76 L58 66 C58 60, 68 56, 68 46 C68 36, 56 30, 48 30 C44 30, 36 34, 34 42 C34 48, 40 50, 40 56 Z"
              fill="#F8FAFC"
              stroke="#334155"
              strokeWidth="3"
            />
            {/* Knight Eye */}
            <circle cx="44" cy="40" r="2.5" fill="#334155" />
            {/* Mane details */}
            <path d="M54 36 L62 42" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
            <path d="M56 46 L64 50" stroke="#334155" strokeWidth="2" strokeLinecap="round" />
            {/* Sparkle */}
            <circle cx="76" cy="24" r="2.5" fill="#FED7AA" />
          </svg>
        );

      default:
        return (
          <svg viewBox="0 0 100 100" className="w-full h-full">
            <circle cx="50" cy="50" r="42" fill="#2D5A46" stroke="#FFF" strokeWidth="2" />
            <circle cx="50" cy="40" r="16" fill="#FFF" />
            <path d="M25 80 C25 62, 75 62, 75 80" fill="#FFF" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 rounded-2xl overflow-hidden shadow-xs transition-transform hover:scale-105 ${className}`}
      style={{
        width: size,
        height: size,
        background: showBadge ? avatar.badgeBg : 'transparent',
        border: showBadge ? `2px solid ${avatar.borderStroke}` : 'none',
      }}
      title={`${avatar.name} (${avatar.tagline})`}
    >
      <div className="w-[82%] h-[82%] flex items-center justify-center">
        {renderIconSvg()}
      </div>
    </div>
  );
};
