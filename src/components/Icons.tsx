import React from 'react';
import { View, StyleSheet } from 'react-native';
import Svg, { Path, Circle, Rect, G, Defs, LinearGradient as SvgGradient, Stop } from 'react-native-svg';

interface IconProps {
  size?: number;
  color?: string;
}

export const GameControllerIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 6C4.79086 6 3 7.79086 3 10V14C3 16.2091 4.79086 18 7 18H17C19.2091 18 21 16.2091 21 14V10C21 7.79086 19.2091 6 17 6H7Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Circle cx="9" cy="12" r="1.5" fill={color} />
    <Circle cx="15" cy="10" r="1" fill={color} />
    <Circle cx="17" cy="12" r="1" fill={color} />
  </Svg>
);

export const BookIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M4 19.5C4 18.1193 5.11929 17 6.5 17H20V19.5C20 20.8807 18.8807 22 17.5 22H6.5C5.11929 22 4 20.8807 4 19.5Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d="M6.5 2H20V17H6.5C5.11929 17 4 15.8807 4 14.5V4.5C4 3.11929 5.11929 2 6.5 2Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const UserIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="4" stroke={color} strokeWidth="2" fill="none" />
    <Path
      d="M4 20C4 16.134 7.13401 13 11 13H13C16.866 13 20 16.134 20 20V21H4V20Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const BalanceIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3V21"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <Path
      d="M8 8L12 3L16 8"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d="M4 16L8 21L12 16"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d="M12 16L16 21L20 16"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const EyeIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M2 12C2 12 5 5 12 5C19 5 22 12 22 12C22 12 19 19 12 19C5 19 2 12 2 12Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Circle cx="12" cy="12" r="3" stroke={color} strokeWidth="2" fill="none" />
  </Svg>
);

export const FaceIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" fill="none" />
    <Circle cx="9" cy="10" r="1.5" fill={color} />
    <Circle cx="15" cy="10" r="1.5" fill={color} />
    <Path
      d="M8 15Q12 17 16 15"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
  </Svg>
);

export const ArmIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2L12 10M12 10L8 14M12 10L16 14"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Circle cx="12" cy="18" r="4" stroke={color} strokeWidth="2" fill="none" />
  </Svg>
);

export const SpeechIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 7C3 5.89543 3.89543 5 5 5H19C20.1046 5 21 5.89543 21 7V15C21 16.1046 20.1046 17 19 17H13L8 21V17H5C3.89543 17 3 16.1046 3 15V7Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M7 9H17M7 13H13" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const PhoneIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 3H18C19.1046 3 20 3.89543 20 5V19C20 20.1046 19.1046 21 18 21H6C4.89543 21 4 20.1046 4 19V5C4 3.89543 4.89543 3 6 3Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M12 18H12.01" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M8 5V19L19 12L8 5Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={color}
    />
  </Svg>
);

export const CheckIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 13L9 17L19 7"
      stroke={color}
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M18 6L6 18M6 6L18 18"
      stroke={color}
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ArrowLeftIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M19 12H5M5 12L12 5M5 12L12 19"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const ArrowRightIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5 12H19M19 12L12 5M19 12L12 19"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const HeartIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M20.84 4.61C20.3292 4.09888 19.7228 3.69352 19.0554 3.41696C18.3879 3.14039 17.6725 2.99805 16.95 2.99805C16.2275 2.99805 15.5121 3.14039 14.8446 3.41696C14.1772 3.69352 13.5708 4.09888 13.06 4.61L12 5.67L10.94 4.61C9.9083 3.57831 8.50903 2.99871 7.05 2.99871C5.59097 2.99871 4.19171 3.57831 3.16 4.61C2.12831 5.64169 1.54871 7.04097 1.54871 8.5C1.54871 9.95903 2.12831 11.3583 3.16 12.39L4.22 13.45L12 21.23L19.78 13.45L20.84 12.39C21.3511 11.8792 21.7565 11.2728 22.033 10.6054C22.3096 9.93789 22.4519 9.22249 22.4519 8.5C22.4519 7.77751 22.3096 7.0621 22.033 6.39464C21.7565 5.72718 21.3511 5.12084 20.84 4.61Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={color}
    />
  </Svg>
);

export const TrophyIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 9H4.5C3.67157 9 3 8.32843 3 7.5V6C3 5.44772 3.44772 5 4 5H6M18 9H19.5C20.3284 9 21 8.32843 21 7.5V6C21 5.44772 20.5523 5 20 5H18M6 5V7C6 10.3137 8.68629 13 12 13C15.3137 13 18 10.3137 18 7V5H6ZM8 21H16M12 13V21"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const FireIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2C12 2 15 5 15 8C15 9.65685 13.6569 11 12 11C10.3431 11 9 9.65685 9 8C9 5 12 2 12 2Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={color}
      opacity="0.5"
    />
    <Path
      d="M12 11C12 11 18 13 18 17C18 19.7614 15.7614 22 13 22H11C8.23858 22 6 19.7614 6 17C6 13 12 11 12 11Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill={color}
    />
  </Svg>
);

export const GogglesIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Left lens */}
    <Circle cx="7" cy="12" r="4.5" stroke={color} strokeWidth="2" fill="none" />
    {/* Right lens */}
    <Circle cx="17" cy="12" r="4.5" stroke={color} strokeWidth="2" fill="none" />
    {/* Bridge */}
    <Path
      d="M11.5 12H12.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Left strap */}
    <Path
      d="M2.5 12H2.5C2.5 12 2.5 11 3.5 10.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
    {/* Right strap */}
    <Path
      d="M21.5 12H21.5C21.5 12 21.5 11 20.5 10.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);

export const CapeIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Collar/neck attachment */}
    <Path
      d="M8 3C8 3 10 2 12 2C14 2 16 3 16 3"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Cape flowing down - left side */}
    <Path
      d="M8 3C8 3 6 8 5 12C4 16 4 20 6 22"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Cape flowing down - right side */}
    <Path
      d="M16 3C16 3 18 8 19 12C20 16 20 20 18 22"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Cape bottom curve */}
    <Path
      d="M6 22C8 22 10 21 12 21C14 21 16 22 18 22"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Center line for depth */}
    <Path
      d="M12 2V21"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      opacity="0.5"
    />
  </Svg>
);

export const SparkleIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Main sparkle star */}
    <Path
      d="M12 2L13.5 8.5L20 10L13.5 11.5L12 18L10.5 11.5L4 10L10.5 8.5L12 2Z"
      fill={color}
      stroke={color}
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    {/* Small sparkle top right */}
    <Path
      d="M19 4L19.5 5.5L21 6L19.5 6.5L19 8L18.5 6.5L17 6L18.5 5.5L19 4Z"
      fill={color}
    />
    {/* Small sparkle bottom left */}
    <Path
      d="M5 16L5.5 17.5L7 18L5.5 18.5L5 20L4.5 18.5L3 18L4.5 17.5L5 16Z"
      fill={color}
    />
  </Svg>
);

export const ClockIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" fill="none" />
    <Path d="M12 7V12L15 15" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const TimerIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="13" r="8" stroke={color} strokeWidth="2" fill="none" />
    <Path d="M12 9V13L14.5 15.5" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <Path d="M9 3H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M12 3V5" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const WarningIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M10.29 3.86L1.82 18C1.64539 18.3024 1.55299 18.6453 1.55201 18.9945C1.55103 19.3437 1.64151 19.6871 1.81445 19.9905C1.98738 20.2939 2.23675 20.5467 2.53773 20.7239C2.83871 20.9011 3.18082 20.9961 3.53 21H20.47C20.8192 20.9961 21.1613 20.9011 21.4623 20.7239C21.7633 20.5467 22.0126 20.2939 22.1856 19.9905C22.3585 19.6871 22.449 19.3437 22.448 18.9945C22.447 18.6453 22.3546 18.3024 22.18 18L13.71 3.86C13.5317 3.56611 13.2807 3.32312 12.9812 3.15448C12.6817 2.98585 12.3437 2.89725 12 2.89725C11.6563 2.89725 11.3183 2.98585 11.0188 3.15448C10.7193 3.32312 10.4683 3.56611 10.29 3.86Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M12 9V13" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Circle cx="12" cy="17" r="0.5" fill={color} stroke={color} strokeWidth="1" />
  </Svg>
);

export const StarIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z"
      fill={color}
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export const SpiralIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 3C7.03 3 3 7.03 3 12C3 16.97 7.03 21 12 21C16.97 21 21 16.97 21 12C21 10 20 8 19 7"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    <Path
      d="M12 7C9.24 7 7 9.24 7 12C7 14.76 9.24 17 12 17C14.76 17 17 14.76 17 12C17 11 16.5 10 16 9.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    <Circle cx="12" cy="12" r="2" fill={color} />
  </Svg>
);

export const PartyIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M5.8 11.3L2 22L12.7 18.2"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path
      d="M4 13L10 7L12 9L6 15L4 13Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M7 16L12 21" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M12 8L16 4" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M17 3L19 5L17 7L15 5L17 3Z" fill={color} />
    <Path d="M21 8L20 9" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M18 5L17 6" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M20 12L19 13" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const MicrophoneIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="9" y="2" width="6" height="11" rx="3" stroke={color} strokeWidth="2" fill="none" />
    <Path d="M5 10V12C5 16.4183 8.58172 20 13 20H11C15.4183 20 19 16.4183 19 12V10" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M12 20V22M9 22H15" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const HeadphonesIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M3 18V12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12V18"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      fill="none"
    />
    <Rect x="3" y="15" width="4" height="6" rx="2" stroke={color} strokeWidth="2" fill="none" />
    <Rect x="17" y="15" width="4" height="6" rx="2" stroke={color} strokeWidth="2" fill="none" />
  </Svg>
);

export const TheaterIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M7 12C9.20914 12 11 10.2091 11 8C11 5.79086 9.20914 4 7 4C4.79086 4 3 5.79086 3 8C3 10.2091 4.79086 12 7 12Z"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Path d="M7 8C7 9 6 10 5 10M9 10C8 10 7 9 7 8" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path
      d="M17 12C19.2091 12 21 10.2091 21 8C21 5.79086 19.2091 4 17 4C14.7909 4 13 5.79086 13 8C13 10.2091 14.7909 12 17 12Z"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Path d="M15 6C16 6 17 7 17 8M19 6C18 6 17 7 17 8" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M7 12V20M17 12V20" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const TargetIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" fill="none" />
    <Circle cx="12" cy="12" r="6" stroke={color} strokeWidth="2" fill="none" />
    <Circle cx="12" cy="12" r="2" fill={color} />
  </Svg>
);

export const MedalIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="14" r="5" stroke={color} strokeWidth="2" fill="none" />
    <Circle cx="12" cy="14" r="2" fill={color} />
    <Path d="M9 14L7 2L12 5L17 2L15 14" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
  </Svg>
);

export const HospitalIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Rect x="3" y="3" width="18" height="18" rx="2" stroke={color} strokeWidth="2" fill="none" />
    <Path d="M12 8V16M8 12H16" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const PillIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9.5 2.5L2.5 9.5C1.67157 10.3284 1.67157 11.6716 2.5 12.5L11.5 21.5C12.3284 22.3284 13.6716 22.3284 14.5 21.5L21.5 14.5C22.3284 13.6716 22.3284 12.3284 21.5 11.5L12.5 2.5C11.6716 1.67157 10.3284 1.67157 9.5 2.5Z"
      stroke={color}
      strokeWidth="2"
      fill="none"
    />
    <Path d="M8 8L16 16" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const LightbulbIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 18H15M10 21H14M12 3C8.68629 3 6 5.68629 6 9C6 11 7 12.5 8 14C8.5 14.5 9 15.5 9 16V17H15V16C15 15.5 15.5 14.5 16 14C17 12.5 18 11 18 9C18 5.68629 15.3137 3 12 3Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const DropletIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M12 2.69L17.66 8.35C20.78 11.47 20.78 16.53 17.66 19.65C14.54 22.77 9.46 22.77 6.34 19.65C3.22 16.53 3.22 11.47 6.34 8.35L12 2.69Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
  </Svg>
);

export const MuscleIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M6 12C6 10 7 8 9 8C10 8 10.5 8.5 11 9C11.5 8.5 12 8 13 8C15 8 16 10 16 12V18C16 19.1046 15.1046 20 14 20H8C6.89543 20 6 19.1046 6 18V12Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M9 8C9 6.89543 9.89543 6 11 6C12.1046 6 13 6.89543 13 8" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Circle cx="11" cy="4" r="2" stroke={color} strokeWidth="2" fill="none" />
  </Svg>
);

export const PhoneCallIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M22 16.92V19.92C22.0011 20.4832 21.7595 21.0224 21.3294 21.4018C20.8992 21.7812 20.3206 21.9669 19.74 21.92C16.4305 21.5856 13.2427 20.5341 10.41 18.85C7.78369 17.3147 5.56344 15.0945 4.02798 12.468C2.33715 9.6237 1.28546 6.42189 0.959995 3.1C0.913059 2.5206 1.09783 1.94279 1.47638 1.5129C1.85494 1.08301 2.39307 0.84118 2.95599 0.84H5.95599C6.9487 0.829173 7.90238 1.26652 8.52362 2.03949C9.14486 2.81246 9.36881 3.83952 9.13599 4.82C8.91033 5.77997 8.5928 6.71308 8.18599 7.6C7.90934 8.16279 7.84022 8.81057 8.00323 9.42034C8.16624 10.0301 8.55011 10.5564 9.07599 10.9L10.363 11.91C11.7738 14.2856 13.7944 16.3062 16.17 17.717L17.18 19.004C17.5236 19.5299 18.0499 19.9138 18.6597 20.0768C19.2694 20.2398 19.9172 20.1707 20.48 19.894C21.3669 19.4872 22.3 19.1697 23.26 18.944C24.2505 18.7084 25.2878 18.9358 26.0629 19.5648C26.8381 20.1938 27.2706 21.1572 27.24 22.16V25.16C27.2249 25.9684 26.8971 26.7349 26.3266 27.2901C25.7561 27.8453 24.9858 28.1429 24.19 28.118C21.9658 27.9198 19.7915 27.401 17.73 26.58"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      transform="scale(0.85) translate(2, 2)"
    />
  </Svg>
);

export const SpeakerIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M11 5L6 9H2V15H6L11 19V5Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M15.54 8.46C16.4774 9.39764 17.0039 10.6692 17.0039 11.995C17.0039 13.3208 16.4774 14.5924 15.54 15.53" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Path d="M18.36 5.64C20.1066 7.38663 21.0822 9.77131 21.0822 12.255C21.0822 14.7387 20.1066 17.1234 18.36 18.87" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const KeyIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="7" cy="17" r="4" stroke={color} strokeWidth="2" fill="none" />
    <Path d="M10.5 14.5L21 4M21 4L18 4M21 4L21 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </Svg>
);

export const RocketIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Path
      d="M9 19C9 19 8 17 8 15C8 13 9 11 9 11M15 19C15 19 16 17 16 15C16 13 15 11 15 11M12 22C12 22 11 21 11 19V11L12 2L13 11V19C13 21 12 22 12 22Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    <Path d="M7 9C7 9 6 10 4 10C2 10 2 9 2 9M17 9C17 9 18 10 20 10C22 10 22 9 22 9" stroke={color} strokeWidth="2" strokeLinecap="round" />
    <Circle cx="12" cy="8" r="2" fill={color} />
  </Svg>
);

export const SmileyIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="10" stroke={color} strokeWidth="2" fill="none" />
    <Circle cx="8" cy="10" r="1.5" fill={color} />
    <Circle cx="16" cy="10" r="1.5" fill={color} />
    <Path d="M8 14C8 14 9.5 16 12 16C14.5 16 16 14 16 14" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

export const BootsIcon: React.FC<IconProps> = ({ size = 24, color = '#000' }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Boot shaft/leg */}
    <Path
      d="M8 3C8 3 9 3 10 3V12"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Boot body */}
    <Path
      d="M6 12H14C14.5523 12 15 12.4477 15 13V19C15 19.5523 14.5523 20 14 20H8"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Boot sole */}
    <Path
      d="M5 20H14C15.1046 20 16 20.4477 16 21C16 21.5523 15.1046 22 14 22H5C3.89543 22 3 21.5523 3 21C3 20.4477 3.89543 20 5 20Z"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    />
    {/* Boot laces/detail lines */}
    <Path d="M10 14H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M10 16H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    <Path d="M10 18H13" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
    {/* Ankle detail */}
    <Path
      d="M10 12C10 12 10 10 10 8"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </Svg>
);
