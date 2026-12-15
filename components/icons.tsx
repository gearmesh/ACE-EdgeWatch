
/**
 * Icon Library
 *
 * A centralized collection of boxes used throughout the application.
 * All icons accept an optional `className` prop for Tailwind utility overrides.
 */

import React from 'react';

const iconProps = {
  className: "h-8 w-8 text-white",
  strokeWidth: "1.5",
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor"
};

export const EyeIcon: React.FC<{className?: string}> = ({className}) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className={className || "h-12 w-12 text-cyan-400"}
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    />
  </svg>
);

export const UserIcon: React.FC<{className?: string}> = ({className}) => (
  <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);


export const CloudIcon: React.FC<{className?: string}> = ({className}) => (
  <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
    <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15a4.5 4.5 0 004.5 4.5H18a3.75 3.75 0 001.332-7.257 3 3 0 00-3.758-3.848 5.25 5.25 0 00-10.233 2.33A4.5 4.5 0 002.25 15z" />
  </svg>
);

export const ComputerIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-1.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25A2.25 2.25 0 015.25 3h13.5A2.25 2.25 0 0121 5.25z" />
    </svg>
);

export const CartIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c.51 0 .962-.328 1.093-.822l-1.342-6.111H5.12z" />
    </svg>
);

export const MailIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
    </svg>
);

export const PhoneIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" />
    </svg>
);

export const MessageIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 01.865-.501 48.172 48.172 0 003.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0012 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018z" />
    </svg>
);

export const KeyIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 5.25a3 3 0 013 3m3 0a6 6 0 01-7.029 5.912c-.563-.097-1.159.026-1.563.43L10.5 17.25H8.25v2.25H6v2.25H2.25v-2.818c0-.597.237-1.17.659-1.591l6.499-6.499c.404-.404.527-1 .43-1.563A6 6 0 1121.75 8.25z" />
    </svg>
);

// Added className prop support to fix TypeScript error in GuidewirePage.tsx
export const PlaceholderIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM12.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0zM18.75 12a.75.75 0 11-1.5 0 .75.75 0 011.5 0z" />
    </svg>
);

export const BackArrowIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
    </svg>
);

export const MapIcon: React.FC<{className?: string}> = ({className}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={className || "h-8 w-8 text-white"} 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth={1.5}
    >
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 20.25l-4.5-2.25v-11.25l4.5 2.25m0 0l4.5-2.25M9 20.25v-11.25m4.5 2.25l4.5-2.25m0 0l-4.5 2.25m4.5-2.25v11.25l-4.5 2.25M3.75 6.75l4.5-2.25m0 0l4.5 2.25m0 0l4.5-2.25m0 0l-4.5-2.25m-4.5 2.25l-4.5 2.25" />
    </svg>
);

export const MapLocationIcon: React.FC<{className?: string}> = ({className}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={className || "h-8 w-8 text-white"} 
        fill="none" 
        viewBox="0 0 24 24" 
        stroke="currentColor" 
        strokeWidth={1.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
    </svg>
);

export const ServerIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
    </svg>
);

export const BuildingIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
    </svg>
);

export const SalesforceIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="sf-cloud-grad" x1="6" y1="10" x2="42" y2="38" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#1BC0F5" />
                <stop offset="100%" stopColor="#0089D0" />
            </linearGradient>
        </defs>
        <path
            d="M19.8 11.8c2.2-2.3 5.5-3.4 8.8-2.6 3.1.7 5.5 3.1 6.3 6.1 1-.3 2-.4 3.1-.2 4.1.6 7 4.4 6.5 8.5-.5 3.9-3.9 6.8-7.8 6.8h-.8c-1.1 2.7-3.8 4.5-6.9 4.5-1.5 0-3-.5-4.2-1.3-1.4 2.1-3.8 3.4-6.5 3.4-3.6 0-6.7-2.4-7.6-5.7-.4.1-.8.1-1.3.1-4.1 0-7.4-3.3-7.4-7.4 0-3.2 2-6 5-7-.1-.5-.1-1.1-.1-1.6 0-4.6 3.7-8.3 8.3-8.3 1.7 0 3.3.5 4.6 1.5z"
            fill="url(#sf-cloud-grad)"
        />
        <text
            x="24"
            y="26.5"
            textAnchor="middle"
            fill="#FFFFFF"
            fontFamily="Inter, system-ui, -apple-system, sans-serif"
            fontWeight="800"
            fontStyle="italic"
            fontSize="8.6"
            letterSpacing="-0.3"
        >
            salesforce
        </text>
    </svg>
);

export const MSEntraIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="entra-left-grad" x1="6" y1="10" x2="24" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#6CE0FF" />
                <stop offset="100%" stopColor="#0078D4" />
            </linearGradient>
            <linearGradient id="entra-right-grad" x1="24" y1="8" x2="42" y2="40" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#28A8EA" />
                <stop offset="100%" stopColor="#0E4B94" />
            </linearGradient>
        </defs>
        {/* Outer left facet */}
        <path d="M24 5L5 27.5L24 39L16 27.5L24 18V5Z" fill="url(#entra-left-grad)" />
        {/* Outer right facet */}
        <path d="M24 5L43 27.5L24 39L32 27.5L24 18V5Z" fill="url(#entra-right-grad)" />
        {/* Inner glowing diamond core */}
        <path d="M24 17.5L15.5 27.5L24 38.5L32.5 27.5L24 17.5Z" fill="#50E6FF" fillOpacity="0.92" />
        <path d="M24 17.5L32.5 27.5L24 38.5V17.5Z" fill="#0078D4" fillOpacity="0.65" />
    </svg>
);

export const MSTeamsIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Back right person */}
        <circle cx="35.5" cy="14.5" r="4" fill="#5059C9" />
        <path d="M30 21C30 19.343 31.343 18 33 18H39C40.657 18 42 19.343 42 21V29C42 32.314 39.314 35 36 35C32.686 35 30 32.314 30 29V21Z" fill="#5059C9" />
        {/* Center person */}
        <circle cx="26.5" cy="12" r="5" fill="#7B83EB" />
        <path d="M18 20.5C18 18.567 19.567 17 21.5 17H31.5C33.433 17 35 18.567 35 20.5V30.5C35 35.194 31.194 39 26.5 39C21.806 39 18 35.194 18 30.5V20.5Z" fill="#7B83EB" />
        {/* Front T badge */}
        <rect x="6" y="15" width="20" height="20" rx="3.2" fill="#464EB8" />
        <path d="M11 20.5H21V23H17.4V31H14.6V23H11V20.5Z" fill="#FFFFFF" />
    </svg>
);

export const PulseSecureIcon: React.FC<{className?: string}> = ({className}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 43 45" 
        className={className || "h-8 w-8"}
    >
        <path fill="#ffffff" d="M0 0L0 45L43 45L43 0L0 0z"/>
        <path fill="#5dbb47" d="M33 35C32.1012 26.2653 22.4823 18.3608 16 13L16 12L22 6L23 6L29 12L29 13L25 16C32.7897 22.1889 34.3451 5.63803 23.9999 2.81854C18.2347 1.24731 11.0331 9.53087 13.076 14.9895C15.7428 22.1149 26.451 31.7098 33 35z"/>
        <path fill="#19232b" d="M10 32L10 33C13.4435 36.4409 31.5002 49.5168 27 35L26 35L23 39C19.1563 35.1675 15.7653 30.228 10 32z"/>
    </svg>
);

export const CitrixIcon: React.FC<{className?: string}> = ({className}) => (
<svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
    {/* Scaling Group:
      - scale(0.917): Shrinks the content to ~22px width (leaving 1px padding on each side).
      - translate(1, 1): Centers the shrunk content back into the 24x24 box.
    */}
    <g transform="translate(1, 1) scale(0.917)">
        
        {/* Background Circle (Citrix Brand Blue) */}
        <circle cx="12" cy="12" r="12" fill="#0067B9" />
        
        {/* Signal Arcs 
            - Grouped to apply shared styles (white stroke, round caps)
        */}
        <g stroke="white" strokeWidth="2.5" strokeLinecap="round">
            {/* Inner Arc */}
            <path d="M15.9,9.75 A4.5,4.5 0 1,0 15.9,14.25" />
            
            {/* Outer Arc */}
            <path d="M18.9,8 A8,8 0 1,0 18.9,16" />
        </g>
        
        {/* Center Dot */}
        <circle cx="12" cy="12" r="1.5" fill="white" />
    </g>
</svg>
);

export const BigIPIcon: React.FC<{className?: string}> = ({className}) => (
<svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="none">
    {/* Red Circle (F5 Brand Red) */}
    <circle cx="12" cy="12" r="10" fill="#E31E29"/>
    
    {/* F5 Text Logo */}
    <text 
        x="12" 
        y="12" 
        dy=".35em" 
        textAnchor="middle" 
        fill="white" 
        fontFamily="Arial, sans-serif" 
        fontWeight="bold" 
        fontSize="14"
        letterSpacing="-1.5"
    >
        f5
    </text>
</svg>
);

export const BMCHelixIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-8 w-8 text-white"} viewBox="0 0 32 32" fill="currentColor">
        <path d="M12.789 2.133c-6.111 0.011-10.933 5.433-10.1 11.456 0.611 4.5 3.989 8.278 8.444 9.178 0.356 0.078 0.733 0.111 1.1 0.111 5.922-0.011 10.7-5.178 10.333-11.1-0.267-4.144-3.233-7.589-7.278-8.5-0.167-0.033-0.344-0.056-0.511-0.089l-0.011 0.033c0.1 0.022 0.211 0.044 0.311 0.067 3.322 0.744 5.756 3.6 5.989 7.033 0.311 4.8-3.1 9.078-7.856 9.544-4.822 0.489-9.178-2.811-9.833-7.511-0.7-5.022 2.767-9.489 7.744-9.9l0.189-0.011c-1.122-0.656-2.433-1.044-3.8-1.078h-0.011zM19.211 19.867c6.111-0.011 10.933-5.433 10.1-11.456-0.611-4.5-3.989-8.278-8.444-9.178-0.356-0.078-0.733-0.111-1.1-0.111-5.922 0.011-10.7 5.178-10.333 11.1 0.267 4.144 3.233 7.589 7.278 8.5 0.167 0.033 0.344 0.056 0.511 0.089l0.011-0.033c-0.1-0.022-0.211-0.044-0.311-0.067-3.322-0.744-5.756-3.6-5.989-7.033-0.311-4.8 3.1-9.078 7.856 9.544-4.822 0.489-9.178-2.811-9.833-7.511-0.7-5.022-2.767-9.489-7.744-9.9l-0.189 0.011c1.122 0.656 2.433 1.044 3.8 1.078h0.011z"/>
    </svg>
);

export const CloudflareIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Main Cloudflare orange cloud */}
        <path
            d="M34.2 33.5H11.5C7.9 33.5 5 30.7 5 27.2C5 24.1 7.3 21.5 10.3 21C10.9 15.6 15.5 11.5 21.1 11.5C26.2 11.5 30.5 15 31.6 19.8C32.4 19.5 33.2 19.3 34.1 19.3C37.6 19.3 40.5 22.1 40.5 25.6C40.5 26 40.4 26.4 40.3 26.8C39.9 30.6 37.5 33.5 34.2 33.5Z"
            fill="#F38020"
        />
        {/* Lighter amber secondary right cloud wing */}
        <path
            d="M35.4 21.2C34.3 21.2 33.3 21.5 32.4 22.1C32.1 22.3 31.9 22.7 31.8 23.1L30.5 27.6C30.3 28.4 30.5 29.2 31.1 29.7C31.5 30.1 32.1 30.3 32.8 30.3H38.6C41.1 30.3 43.2 28.3 43.2 25.8C43.2 23.3 41.1 21.2 38.6 21.2H35.4Z"
            fill="#FAAE40"
        />
        {/* Clean horizontal speed highlight */}
        <path d="M12.5 29.5H28.5" stroke="#FFF7ED" strokeOpacity="0.35" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
);

export const MultipleAppsIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6A2.25 2.25 0 013.75 18v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25A2.25 2.25 0 0113.5 18v-2.25z" />
    </svg>
);

export const FamilyIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        {/* Person 1 (Left Parent) */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 9a2 2 0 100-4 2 2 0 000 4zM6 10c-1.5 0-3 1-3 2v2h6v-2c0-1-1.5-2-3-2z" />
        {/* Person 2 (Right Parent) */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M18 9a2 2 0 100-4 2 2 0 000 4zM18 10c-1.5 0-3 1-3 2v2h6v-2c0-1-1.5-2-3-2z" />
        {/* Person 3 (Child Left) */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M10 16a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM10 17c-1 0-2 .5-2 1.5V20h4v-1.5c0-1-1-1.5-2-1.5z" />
        {/* Person 4 (Child Right) */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M14 16a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM14 17c-1 0-2 .5-2 1.5V20h4v-1.5c0-1-1-1.5-2-1.5z" />
    </svg>
);

export const CarCrashIcon: React.FC = () => (
    <svg {...iconProps} xmlns="http://www.w3.org/2000/svg">
        {/* Car body */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.882 9.75H5.118a3.75 3.75 0 00-3.75 3.75v4.5h1.5v-1.5h18v1.5h1.5v-4.5a3.75 3.75 0 00-3.75-3.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.118 9.75l1.5-4.5h10.764l1.5 4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 17.25a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM16.5 17.25a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
        {/* Crash Graphic: A stylized impact star */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 1.5l1.2 3.6h3.6l-3 2.4 1.2 3.6-3-2.4-3 2.4 1.2-3.6-3-2.4h3.6z" fill="currentColor" opacity="0.9" />
    </svg>
);

export const CarIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M18.882 9.75H5.118a3.75 3.75 0 00-3.75 3.75v4.5h1.5v-1.5h18v1.5h1.5v-4.5a3.75 3.75 0 00-3.75-3.75z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M5.118 9.75l1.5-4.5h10.764l1.5 4.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 17.25a1.5 1.5 0 100 3 1.5 1.5 0 000-3zM16.5 17.25a1.5 1.5 0 100 3 1.5 1.5 0 000-3z" />
    </svg>
);

export type DmvIconOptionId =
    | 'license-plate'
    | 'real-id'
    | 'highway-car'
    | 'gold-shield'
    | 'golden-gate-car'
    | 'steering-tag';

export const DMV_ICON_STORAGE_KEY = 'edgewatch_dmv_icon_v1';

export function getSavedDmvIconId(): DmvIconOptionId | null {
    try {
        const saved = typeof window !== 'undefined' ? window.localStorage.getItem(DMV_ICON_STORAGE_KEY) : null;
        if (
            saved === 'license-plate' ||
            saved === 'real-id' ||
            saved === 'highway-car' ||
            saved === 'gold-shield' ||
            saved === 'golden-gate-car' ||
            saved === 'steering-tag'
        ) {
            return saved;
        }
    } catch {
        // Ignore storage restrictions
    }
    return null;
}

// Option 1: California License Plate
export const DmvLicensePlateIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvPlateBg" x1="4" y1="10" x2="44" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FFFFFF" />
                <stop offset="1" stopColor="#DBEAFE" />
            </linearGradient>
        </defs>
        <rect x="3" y="10" width="42" height="28" rx="4.5" fill="url(#dmvPlateBg)" stroke="#93C5FD" strokeWidth="1.6" />
        <rect x="5" y="12" width="38" height="24" rx="3" stroke="#BFDBFE" strokeWidth="0.9" />
        {/* Mounting bolt dots */}
        <circle cx="9.5" cy="14.5" r="1.2" fill="#1E3A8A" />
        <circle cx="38.5" cy="14.5" r="1.2" fill="#1E3A8A" />
        <circle cx="9.5" cy="33.5" r="1.2" fill="#1E3A8A" />
        <circle cx="38.5" cy="33.5" r="1.2" fill="#1E3A8A" />
        {/* Red California header */}
        <text x="22" y="18.6" textAnchor="middle" fill="#DC2626" fontSize="6.4" fontWeight="800" fontStyle="italic" fontFamily="Georgia, serif">
            California
        </text>
        {/* Corner registration sticker */}
        <rect x="36.2" y="13.2" width="5.4" height="4.4" rx="1" fill="#F59E0B" stroke="#1E3A8A" strokeWidth="0.7" />
        <text x="38.9" y="16.5" textAnchor="middle" fill="#0F172A" fontSize="3.2" fontWeight="900" fontFamily="system-ui, sans-serif">
            26
        </text>
        {/* Bold Navy DMV */}
        <text x="24" y="32.2" textAnchor="middle" fill="#1E3A8A" fontSize="14.5" fontWeight="900" letterSpacing="1" fontFamily="system-ui, sans-serif">
            DMV
        </text>
    </svg>
);

// Option 2: California REAL ID Card
export const DmvRealIdIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvCardBg" x1="3" y1="10" x2="45" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#1D4ED8" />
                <stop offset="1" stopColor="#0F2C6B" />
            </linearGradient>
            <linearGradient id="dmvCardGold" x1="3" y1="10" x2="45" y2="17" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FDE047" />
                <stop offset="1" stopColor="#F59E0B" />
            </linearGradient>
        </defs>
        <rect x="3" y="10" width="42" height="28" rx="4.5" fill="url(#dmvCardBg)" stroke="#60A5FA" strokeWidth="1.4" />
        {/* Top gold header band */}
        <path d="M3.7 14.5C3.7 12.4 5.4 10.7 7.5 10.7H40.5C42.6 10.7 44.3 12.4 44.3 14.5V17.5H3.7V14.5Z" fill="url(#dmvCardGold)" />
        <text x="21" y="15.7" textAnchor="middle" fill="#0F172A" fontSize="5.2" fontWeight="900" letterSpacing="0.8" fontFamily="system-ui, sans-serif">
            CALIFORNIA
        </text>
        {/* Photo box */}
        <rect x="6.5" y="20" width="12.5" height="14.5" rx="2" fill="#BAE6FD" />
        <circle cx="12.75" cy="24.8" r="2.7" fill="#1E3A8A" />
        <path d="M8.4 33.5C8.4 30.8 10.3 29.1 12.75 29.1C15.2 29.1 17.1 30.8 17.1 33.5V34.5H8.4V33.5Z" fill="#1E3A8A" />
        {/* ID detail bars */}
        <rect x="21.5" y="20.6" width="14" height="2.2" rx="1.1" fill="#FDE047" />
        <rect x="21.5" y="24.6" width="11.5" height="2" rx="1" fill="#93C5FD" />
        <rect x="21.5" y="28.2" width="9" height="2" rx="1" fill="#93C5FD" opacity="0.85" />
        <text x="21.5" y="34.2" fill="#E0F2FE" fontSize="4.6" fontWeight="800" fontFamily="system-ui, sans-serif">
            REAL ID
        </text>
        {/* Golden REAL ID Star */}
        <path d="M38.5 23.2L40.1 26.5L43.7 27L41.1 29.5L41.7 33.1L38.5 31.4L35.3 33.1L35.9 29.5L33.3 27L36.9 26.5L38.5 23.2Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="0.7" />
    </svg>
);

// Option 3: CA Highway Shield & Car
export const DmvHighwayCarIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvHwyGreen" x1="8" y1="6" x2="36" y2="38" gradientUnits="userSpaceOnUse">
                <stop stopColor="#16A34A" />
                <stop offset="1" stopColor="#065F46" />
            </linearGradient>
            <linearGradient id="dmvSedanBlue" x1="16" y1="22" x2="44" y2="41" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E0F2FE" />
                <stop offset="0.55" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
        </defs>
        {/* California State Route Shield */}
        <path d="M9.5 6.5C15 8.2 21 8.2 26.5 6.5C30.2 12 31.2 18.8 29.6 25.2C28 31.6 23.2 36.2 18 39C12.8 36.2 8 31.6 6.4 25.2C4.8 18.8 5.8 12 9.5 6.5Z" fill="url(#dmvHwyGreen)" stroke="#FACC15" strokeWidth="1.8" />
        <path d="M8.5 13.5H27.5" stroke="#FACC15" strokeWidth="1.3" />
        <text x="18" y="12" textAnchor="middle" fill="#FEF08A" fontSize="4.6" fontWeight="900" fontFamily="system-ui, sans-serif">
            CA
        </text>
        {/* Front-View Modern Car */}
        <path d="M21 25.5L23.8 20.5C24.4 19.4 25.5 18.8 26.7 18.8H35.3C36.5 18.8 37.6 19.4 38.2 20.5L41 25.5H21Z" fill="#0F172A" stroke="#7DD3FC" strokeWidth="1.2" />
        <path d="M23.5 24.8L25.5 20.9H36.5L38.5 24.8H23.5Z" fill="#38BDF8" opacity="0.55" />
        <rect x="18" y="25" width="26" height="11" rx="3.2" fill="url(#dmvSedanBlue)" stroke="#0F172A" strokeWidth="1.1" />
        {/* Headlights */}
        <rect x="20" y="28" width="5.2" height="2.6" rx="1.2" fill="#FEF08A" />
        <rect x="36.8" y="28" width="5.2" height="2.6" rx="1.2" fill="#FEF08A" />
        {/* Grille */}
        <rect x="27" y="28.6" width="8" height="3.2" rx="1.3" fill="#0F172A" />
        {/* Tires */}
        <rect x="19.5" y="35.2" width="4.8" height="4.8" rx="1.6" fill="#1E293B" stroke="#64748B" strokeWidth="0.9" />
        <rect x="37.7" y="35.2" width="4.8" height="4.8" rx="1.6" fill="#1E293B" stroke="#64748B" strokeWidth="0.9" />
    </svg>
);

// Option 4: DMV Official Gold Shield
export const DmvGoldShieldIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvShieldGold" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FEF08A" />
                <stop offset="0.5" stopColor="#F59E0B" />
                <stop offset="1" stopColor="#B45309" />
            </linearGradient>
            <linearGradient id="dmvShieldBlue" x1="24" y1="8" x2="24" y2="40" gradientUnits="userSpaceOnUse">
                <stop stopColor="#2563EB" />
                <stop offset="1" stopColor="#1E3A8A" />
            </linearGradient>
        </defs>
        <path d="M24 4L40 10.2V22.5C40 33.4 33.1 40.7 24 44C14.9 40.7 8 33.4 8 22.5V10.2L24 4Z" fill="url(#dmvShieldBlue)" stroke="url(#dmvShieldGold)" strokeWidth="2.6" />
        {/* Golden top sunburst */}
        <path d="M24 9.5V15.5M18.2 11.2L21 15.8M29.8 11.2L27 15.8M14 14.8L18.5 17M34 14.8L29.5 17" stroke="#FDE047" strokeWidth="1.5" strokeLinecap="round" />
        {/* Center band */}
        <rect x="10.2" y="18.2" width="27.6" height="12.4" rx="2" fill="#0F172A" fillOpacity="0.45" />
        <text x="24" y="28.3" textAnchor="middle" fill="#FFFFFF" fontSize="11.2" fontWeight="900" letterSpacing="0.7" fontFamily="system-ui, sans-serif">
            DMV
        </text>
        {/* Bottom golden horizon */}
        <path d="M13 33.2H35L31.5 37.4C29.2 39.4 26.6 40.6 24 41.4C21.4 40.6 18.8 39.4 16.5 37.4L13 33.2Z" fill="url(#dmvShieldGold)" />
    </svg>
);

// Option 5: California Sun, Golden Gate & Car
export const DmvGoldenGateCarIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvCalSun" x1="24" y1="6" x2="24" y2="32" gradientUnits="userSpaceOnUse">
                <stop stopColor="#FDE047" />
                <stop offset="1" stopColor="#F97316" />
            </linearGradient>
            <linearGradient id="dmvCarCyan" x1="8" y1="28" x2="40" y2="39" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E0F2FE" />
                <stop offset="0.5" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#0284C7" />
            </linearGradient>
        </defs>
        {/* Golden California Sun */}
        <circle cx="24" cy="22" r="15.5" fill="url(#dmvCalSun)" />
        {/* Golden Gate Bridge silhouette */}
        <path d="M10 27.5C16.5 26 23 21.5 29 12.5V28M34 12.5V28M29 15.5H34M29 20.5H34M34 13.5C36.8 18 39.2 21.2 41.5 23.5" stroke="#B91C1C" strokeWidth="2.1" strokeLinecap="round" />
        <path d="M14.5 25.8V28M19 23.5V28M23.5 19.5V28M37.5 19.5V28" stroke="#DC2626" strokeWidth="1.2" />
        {/* Modern sleek car silhouette */}
        <path d="M8.5 35.8C8.5 32.8 10.6 31.2 13.5 30.8L18.5 27.4C20.2 26.3 22.2 25.8 24.4 25.8H30.2C32.5 25.8 34.6 26.7 36.2 28.4L38.6 30.8C40.7 31.3 42 32.8 42 35V36.8C42 37.7 41.3 38.4 40.4 38.4H10.2C9.3 38.4 8.5 37.7 8.5 36.8V35.8Z" fill="url(#dmvCarCyan)" stroke="#0F172A" strokeWidth="1.2" />
        <path d="M17.2 30.5L20.4 27.9H29.6L32.8 30.5H17.2Z" fill="#0F172A" opacity="0.72" />
        {/* Wheels */}
        <circle cx="16" cy="38.2" r="3.4" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.3" />
        <circle cx="34.5" cy="38.2" r="3.4" fill="#0F172A" stroke="#CBD5E1" strokeWidth="1.3" />
    </svg>
);

// Option 6: Steering Wheel & Registration Check
export const DmvSteeringTagIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
            <linearGradient id="dmvWheelRim" x1="6" y1="8" x2="38" y2="42" gradientUnits="userSpaceOnUse">
                <stop stopColor="#E0F2FE" />
                <stop offset="0.5" stopColor="#38BDF8" />
                <stop offset="1" stopColor="#1D4ED8" />
            </linearGradient>
        </defs>
        {/* Outer steering wheel ring */}
        <circle cx="22" cy="26" r="15.5" stroke="url(#dmvWheelRim)" strokeWidth="4.4" />
        {/* Spokes */}
        <path d="M9.5 23.5H34.5L30.5 29.5L24.5 29.8L23.5 39.5H20.5L19.5 29.8L13.5 29.5L9.5 23.5Z" fill="#2563EB" stroke="#FACC15" strokeWidth="1.2" strokeLinejoin="round" />
        {/* Center horn emblem */}
        <circle cx="22" cy="26.2" r="3.6" fill="#FACC15" stroke="#0F172A" strokeWidth="1.1" />
        {/* Emerald verification tag badge */}
        <circle cx="36.5" cy="12.5" r="8.2" fill="#10B981" stroke="#A7F3D0" strokeWidth="1.6" />
        <path d="M32.8 12.6L35.4 15.2L40.4 10" stroke="#FFFFFF" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

export const CaDmvIcon: React.FC<{className?: string; option?: DmvIconOptionId | null}> = ({className, option}) => {
    const active = option ?? getSavedDmvIconId();
    switch (active) {
        case 'license-plate':
            return <DmvLicensePlateIcon className={className} />;
        case 'real-id':
            return <DmvRealIdIcon className={className} />;
        case 'highway-car':
            return <DmvHighwayCarIcon className={className} />;
        case 'gold-shield':
            return <DmvGoldShieldIcon className={className} />;
        case 'golden-gate-car':
            return <DmvGoldenGateCarIcon className={className} />;
        case 'steering-tag':
            return <DmvSteeringTagIcon className={className} />;
        default:
            return <CarIcon className={className || "h-9 w-9 text-sky-200"} />;
    }
};


export const TableauIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        {/* Center large orange plus */}
        <path d="M22.5 16H25.5V32H22.5V16ZM16 22.5H32V25.5H16V22.5Z" fill="#E97627" />
        {/* Top blue plus */}
        <path d="M23 5H25V13H23V5ZM20 8H28V10H20V8Z" fill="#4E79A7" />
        {/* Bottom navy-blue plus */}
        <path d="M23 35H25V43H23V35ZM20 38H28V40H20V38Z" fill="#59A14F" />
        {/* Left red plus */}
        <path d="M8 20H10V28H8V20ZM5 23H13V25H5V23Z" fill="#E15759" />
        {/* Right teal plus */}
        <path d="M38 20H40V28H38V20ZM35 23H43V25H35V23Z" fill="#76B7B2" />
        {/* Diagonal accent crosses */}
        <path d="M13.2 10.5H14.8V16.5H13.2V10.5ZM11 12.7H17V14.3H11V12.7Z" fill="#F28E2B" />
        <path d="M33.2 10.5H34.8V16.5H33.2V10.5ZM31 12.7H37V14.3H31V12.7Z" fill="#4E79A7" />
        <path d="M13.2 31.5H14.8V37.5H13.2V31.5ZM11 33.7H17V35.3H11V33.7Z" fill="#76B7B2" />
        <path d="M33.2 31.5H34.8V37.5H33.2V31.5ZM31 33.7H37V35.3H31V33.7Z" fill="#E15759" />
    </svg>
);

export const MuleSoftIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="24" cy="24" r="20" fill="#00A0DF" />
        <circle cx="24" cy="24" r="16.2" stroke="#FFFFFF" strokeWidth="2.4" fill="none" />
        <path
            d="M15.2 31.5L17.8 16.8L24 26.2L30.2 16.8L32.8 31.5H29.4L27.9 22.8L24 28.8L20.1 22.8L18.6 31.5H15.2Z"
            fill="#FFFFFF"
        />
    </svg>
);

export const GiftIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.25v8.25a1.5 1.5 0 01-1.5 1.5H4.5a1.5 1.5 0 01-1.5-1.5v-8.25M12 4.875A2.625 2.625 0 109.375 7.5H12m0-2.625V7.5m0-2.625A2.625 2.625 0 1114.625 7.5H12m0 0V21m-8.625-9.75h18c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125h-18c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125z" />
    </svg>
);

export const QuestionIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-8 w-8 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M12 17.25h.007v.008H12v-.008z" />
    </svg>
);

export const LightningIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
    </svg>
);

export const SearchEyeIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        <circle cx="10.5" cy="10.5" r="2.5" fill="currentColor" opacity="0.5" />
    </svg>
);

export const TableListIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
       <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    </svg>
);

export const OldPhoneIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
        {/* Heavy Plastic Handset with rounded ends */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M1 9c0-1.5 2-2 11-2s11 0.5 11 2l-2 3.5h-2l-1-2H7l-1 2H4l-2-3.5z" />
        {/* Trapezoidal Desk Base */}
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 14l-2 7h18l-2-7H5z" />
        {/* Large Rotary Dial Center */}
        <circle cx="12" cy="17.5" r="2.8" />
        {/* Smaller hole pattern in the dial */}
        <circle cx="12" cy="15.8" r="0.45" fill="currentColor" stroke="none" />
        <circle cx="13.7" cy="17.5" r="0.45" fill="currentColor" stroke="none" />
        <circle cx="12" cy="19.2" r="0.45" fill="currentColor" stroke="none" />
        <circle cx="10.3" cy="17.5" r="0.45" fill="currentColor" stroke="none" />
    </svg>
);

export const GuidewireIcon: React.FC<{className?: string}> = ({className}) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className || "h-8 w-8"}>
        <rect width="24" height="24" rx="4" fill="#00A99D" />
        <path d="M18 6H6V18H18V12H12V14H16V16H8V8H16V10H18V6Z" fill="white" />
    </svg>
);

export const ShareIcon: React.FC<{className?: string}> = ({className}) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className || "h-8 w-8 text-white"} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
  </svg>
);

export const BeakerIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v1.244c0 .892-.567 1.686-1.398 2.012a4.498 4.498 0 01-3.23 0c-.831-.326-1.398-1.12-1.398-2.012V3.104M4.144 6.272L2.739 7.677a2.25 2.25 0 00-.659 1.591v9.082a2.25 2.25 0 002.25 2.25h15.334a2.25 2.25 0 002.25-2.25V9.268c0-.597-.237-1.17-.659-1.591l-1.405-1.405m-15.334 0c-.831-.326-1.398-1.12-1.398-2.012V3.104M4.144 6.272a4.498 4.498 0 013.23 0c.831.326 1.398 1.12 1.398 2.012v1.244M7.374 6.272a4.498 4.498 0 013.23 0c.831.326 1.398 1.12 1.398 2.012v1.244m3.14-3.14V3.104m0 0a2.25 2.25 0 002.25 2.25M17.856 6.272l1.405-1.405m-1.405 1.405a4.498 4.498 0 01-3.23 0c-.831-.326-1.398-1.12-1.398-2.012V3.104M12 21.75V12m0 0H7.5m4.5 0h4.5" />
    </svg>
);

export const GitHubIcon: React.FC<{className?: string}> = ({className}) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className || "h-8 w-8 text-white"} 
    fill="currentColor" 
    viewBox="0 0 24 24"
  >
    <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.042-1.416-4.042-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
  </svg>
);

export const CreditCardIcon: React.FC<{className?: string}> = ({className}) => (
    <svg {...iconProps} className={className || iconProps.className} xmlns="http://www.w3.org/2000/svg">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" />
    </svg>
);

export const GoogleIcon: React.FC<{className?: string}> = ({className}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        className={className || "h-8 w-8"} 
        viewBox="0 0 24 24" 
        fill="currentColor"
    >
        <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.908 3.152-1.928 4.176-1.288 1.288-3.312 2.696-6.832 2.696-5.44 0-9.672-4.432-9.672-9.872s4.232-9.872 9.672-9.872c3.08 0 5.376 1.2 7.008 2.76l2.304-2.304C18.896 1.056 16.032 0 12.48 0 5.864 0 0 5.36 0 12s5.864 12 12.48 12c3.576 0 6.272-1.176 8.352-3.352 2.144-2.144 2.824-5.152 2.824-7.592 0-.72-.064-1.424-.184-2.136H12.48z" />
    </svg>
);

export const VerizonIcon: React.FC<{className?: string}> = ({className}) => (
  <svg 
    viewBox="0 0 24 24" 
    className={className || "h-8 w-8"} 
    fill="none" 
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect width="24" height="24" rx="5" fill="#0F172A" stroke="#334155" strokeWidth="1" />
    <path 
      d="M5 11.5L9.5 16.5L19 7" 
      stroke="#EF4444" 
      strokeWidth="3.2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
    />
  </svg>
);

export const WifiIcon: React.FC<{className?: string}> = ({className}) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    className={className || "h-8 w-8 text-white"} 
    fill="none" 
    viewBox="0 0 24 24" 
    stroke="currentColor" 
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.288 15.038a5.25 5.25 0 017.424 0M5.106 11.856c3.807-3.808 9.98-3.808 13.788 0M1.924 8.674c5.565-5.565 14.587-5.565 20.152 0M12 18.75h.007v.008H12v-.008z" />
  </svg>
);

export const BellIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.857 17.082a23.848 23.848 0 005.454-1.31A8.967 8.967 0 0118 9.75v-.7V9A6 6 0 006 9v.75a8.967 8.967 0 01-2.312 6.022c1.733.64 3.56 1.085 5.455 1.31m5.714 0a24.255 24.255 0 01-5.714 0m5.714 0a3 3 0 11-5.714 0" />
  </svg>
);

export const AdjustmentsIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 11-3 0m3 0a1.5 1.5 0 10-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m-9.75 0h9.75" />
  </svg>
);

export const PlusIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
  </svg>
);

export const TrashIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
  </svg>
);

export const PencilIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L6.832 19.82a4.5 4.5 0 01-1.897 1.13l-2.685.8.8-2.685a4.5 4.5 0 011.13-1.897L16.863 4.487zm0 0L19.5 7.125" />
  </svg>
);

export const CheckIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
  </svg>
);

export const RefreshIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
  </svg>
);

export const AlertTriangleIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-amber-400"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
  </svg>
);

export const ShieldCheckIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-emerald-400"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
  </svg>
);

export const ActivityIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-cyan-400"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5h3.75l2.25-7.5 4.5 15 2.25-7.5h3.75" />
  </svg>
);

export const ExternalLinkIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-slate-400"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 6H5.25A2.25 2.25 0 003 8.25v10.5A2.25 2.25 0 005.25 21h10.5A2.25 2.25 0 0018 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25" />
  </svg>
);

export const DownloadIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
  </svg>
);

export const UploadIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5" />
  </svg>
);

export const TerminalIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 7.5l3 3-3 3m4.5 3h6m-13.5 4.5h16.5a2.25 2.25 0 002.25-2.25V5.25A2.25 2.25 0 0019.5 3H4.5A2.25 2.25 0 002.25 5.25v13.5A2.25 2.25 0 004.5 21z" />
  </svg>
);

export const DatabaseIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
  </svg>
);

export const CpuIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-6 w-6 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25zm.75-12h9v9h-9v-9z" />
  </svg>
);

export const VolumeUpIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.114 5.636a9 9 0 010 12.728M16.463 8.288a5.25 5.25 0 010 7.424M6.75 8.25l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.757 3.63 8.25 4.51 8.25H6.75z" />
  </svg>
);

export const VolumeOffIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5 text-white"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 9.75L19.5 12m0 0l2.25 2.25M19.5 12l2.25-2.25M19.5 12l-2.25 2.25m-10.5-3.75l4.72-4.72a.75.75 0 011.28.53v15.88a.75.75 0 01-1.28.53l-4.72-4.72H4.51c-.88 0-1.704-.507-1.938-1.354A9.01 9.01 0 012.25 12c0-.83.112-1.633.322-2.396C2.806 8.757 3.63 8.25 4.51 8.25H6.75z" />
  </svg>
);

export const OpenTextIcon: React.FC<{className?: string}> = ({className}) => (
  <svg
    viewBox="0 0 100 100"
    className={className || "h-8 w-8"}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    <defs>
      <linearGradient id="opentext-blue-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#0D70FF" />
        <stop offset="50%" stopColor="#0240D4" />
        <stop offset="100%" stopColor="#001994" />
      </linearGradient>
    </defs>
    <rect width="100" height="100" rx="18" fill="url(#opentext-blue-grad)" />
    {/* Letter 'o' */}
    <path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M34 41C45.598 41 55 50.402 55 62C55 73.598 45.598 83 34 83C22.402 83 13 73.598 13 62C13 50.402 22.402 41 34 41ZM34 52.8C28.919 52.8 24.8 56.919 24.8 62C24.8 67.081 28.919 71.2 34 71.2C39.081 71.2 43.2 67.081 43.2 62C43.2 56.919 39.081 52.8 34 52.8Z"
      fill="white"
    />
    {/* Letter 't' */}
    <path
      d="M59.5 22H69.5Q71 22 71 23.5V33.5H85Q86.5 33.5 85.8 34.8L80.2 44.5Q79.6 45.5 78.3 45.5H71V66.5Q71 71.5 76.5 71.5H81.5Q83 71.5 83 73V81.5Q83 83 81.5 83H75.5C63.5 83 58 77.5 58 66.5V23.5Q58 22 59.5 22Z"
      fill="white"
    />
  </svg>
);

export const AAALogoIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 132 76" className={className || "h-9 w-auto"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="aaa-red-oval" x1="15%" y1="10%" x2="85%" y2="90%">
        <stop offset="0%" stopColor="#FF2B2B" />
        <stop offset="45%" stopColor="#EE1616" />
        <stop offset="100%" stopColor="#C90D14" />
      </linearGradient>
    </defs>

    {/* Sweeping Tilted White Orbital Swoosh (behind red oval) */}
    <path
      d="M72 20.5C95 11.5 117 9.5 124.5 15.5C130.5 20.5 123 34 103 47.5C78 64.5 41 72.5 20 69C9.5 67.2 7.5 59.5 16.5 47.5L22.5 48.5C15.5 57.5 17 63 25 64C43.5 66.2 76.5 58.2 98.5 43.2C114.5 32.2 120 22.5 115.5 18.8C110 14.3 93 16.8 73.5 24.5Z"
      fill="#FFFFFF"
      stroke="#081226"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Red AAA Oval with subtle dark border */}
    <ellipse cx="53" cy="37" rx="38" ry="22" fill="url(#aaa-red-oval)" stroke="#080D18" strokeWidth="1.8" />
    {/* Subtle top-left bevel sheen inside oval */}
    <path
      d="M17.5 34.5C19.5 23.5 34 16.8 53 16.8C62.5 16.8 71 18.5 77.5 21.5"
      stroke="white"
      strokeOpacity="0.32"
      strokeWidth="1.4"
      strokeLinecap="round"
    />

    {/* Left 'A' */}
    <path
      d="M21 49.5L32.8 23.5H38.8L44.2 49.5H38.6L37.5 43.8H29.3L26.9 49.5H21Z"
      fill="#EE1616"
      stroke="#0A0D14"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M31.2 39.2H36.6L35.3 30.8L31.2 39.2Z" fill="#0A0D14" />

    {/* Right 'A' */}
    <path
      d="M61.5 49.5L68.2 23.5H74.2L84.8 49.5H78.9L76.7 43.8H68.5L67.2 49.5H61.5Z"
      fill="#EE1616"
      stroke="#0A0D14"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M69.6 39.2H75L71.7 30.8L69.6 39.2Z" fill="#0A0D14" />

    {/* Center 'A' (foreground, overlapping slightly) */}
    <path
      d="M39.5 51.5L50 19.5H56.5L66.5 51.5H59.8L57.7 44.8H48.3L46.2 51.5H39.5Z"
      fill="#EE1616"
      stroke="#0A0D14"
      strokeWidth="2.1"
      strokeLinejoin="round"
    />
    <path d="M49.8 39.8H56.2L53.1 28.4L49.8 39.8Z" fill="#0A0D14" />
  </svg>
);

export const CalendarCheckIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-7 w-7"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 14.5l1.75 1.75 3.75-3.75" />
  </svg>
);

export const HeadsetIcon: React.FC<{className?: string}> = ({className}) => (
  <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-7 w-7"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75V11a7.5 7.5 0 0115 0v1.75" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75h1.875a1.125 1.125 0 011.125 1.125v3.375a1.125 1.125 0 01-1.125 1.125H4.5A1.5 1.5 0 013 16.875v-2.625a1.5 1.5 0 011.5-1.5zm13.125 0H19.5a1.5 1.5 0 011.5 1.5v2.625a1.5 1.5 0 01-1.5 1.5h-1.875a1.125 1.125 0 01-1.125-1.125v-3.375a1.125 1.125 0 011.125-1.125z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 18.375v.375a2.25 2.25 0 01-2.25 2.25H13.5" />
    <circle cx="12.5" cy="21" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const PulseWaveIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 180 38" className={className || "h-8 w-auto"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="pulse-line-grad" x1="0%" y1="50%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#38BDF8" stopOpacity="0" />
        <stop offset="25%" stopColor="#38BDF8" stopOpacity="0.9" />
        <stop offset="55%" stopColor="#67E8F9" stopOpacity="1" />
        <stop offset="85%" stopColor="#0EA5E9" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
      </linearGradient>
      <filter id="pulse-glow" x="-15%" y="-40%" width="130%" height="180%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <path
      d="M2 23H42L50 16L58 26L67 6L77 32L86 14L93 23H178"
      stroke="url(#pulse-line-grad)"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      filter="url(#pulse-glow)"
    />
  </svg>
);

export const MobilePassIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="mobilepass-grad" x1="8" y1="4" x2="40" y2="44" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="55%" stopColor="#2563EB" />
        <stop offset="100%" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    {/* Shield Outer Frame */}
    <path
      d="M24 4L40 10.5V22.5C40 33 33.2 40.8 24 44C14.8 40.8 8 33 8 22.5V10.5L24 4Z"
      fill="url(#mobilepass-grad)"
      fillOpacity="0.22"
      stroke="url(#mobilepass-grad)"
      strokeWidth="2.5"
      strokeLinejoin="round"
    />
    {/* Mobile Token / Key Inner Emblem */}
    <rect x="17" y="13" width="14" height="22" rx="3" stroke="#E0F2FE" strokeWidth="2.2" fill="#0B1E3D" />
    <circle cx="24" cy="21" r="2.6" stroke="#38BDF8" strokeWidth="2" />
    <path d="M24 23.6V27.8M24 26.2H26.2" stroke="#38BDF8" strokeWidth="2" strokeLinecap="round" />
    <circle cx="24" cy="31.5" r="1" fill="#7DD3FC" />
  </svg>
);

export const GenesysIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Iconic Genesys coral-orange radial dot cluster */}
    <circle cx="24" cy="24" r="5.5" fill="#FF4F1F" />
    <circle cx="24" cy="10" r="3.4" fill="#FF4F1F" />
    <circle cx="24" cy="38" r="3.4" fill="#FF4F1F" />
    <circle cx="10" cy="24" r="3.4" fill="#FF4F1F" />
    <circle cx="38" cy="24" r="3.4" fill="#FF4F1F" />
    <circle cx="14.1" cy="14.1" r="2.8" fill="#FF6E47" />
    <circle cx="33.9" cy="14.1" r="2.8" fill="#FF6E47" />
    <circle cx="14.1" cy="33.9" r="2.8" fill="#FF6E47" />
    <circle cx="33.9" cy="33.9" r="2.8" fill="#FF6E47" />
    <circle cx="24" cy="24" r="2.1" fill="#FFF7ED" />
  </svg>
);

export const AWSIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Crisp bold 'aws' wordmark */}
    <text
      x="24"
      y="24"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Inter, system-ui, -apple-system, sans-serif"
      fontWeight="800"
      fontSize="16"
      letterSpacing="-0.5"
    >
      aws
    </text>
    {/* Signature Amazon/AWS orange smile arrow */}
    <path
      d="M9.5 31.2C14.8 35.1 22.3 36.6 29.8 35.2C33.4 34.5 36.5 33.1 38.8 31.4"
      stroke="#FF9900"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path
      d="M35.5 29.5L40.4 30.5L38.4 35.2"
      stroke="#FF9900"
      strokeWidth="2.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const AzureIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="azure-left-grad" x1="20" y1="8" x2="11" y2="39" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#114A8B" />
        <stop offset="100%" stopColor="#0669BC" />
      </linearGradient>
      <linearGradient id="azure-right-grad" x1="25" y1="9" x2="36" y2="40" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3CCBF4" />
        <stop offset="100%" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    {/* Left wing of Azure A */}
    <path d="M19.8 7.5L6.5 38.5H16.2L26.2 14.5L19.8 7.5Z" fill="url(#azure-left-grad)" />
    {/* Right wing + bottom cross-bar of Azure A */}
    <path d="M19.8 7.5L29.6 31.5H19.4L16.2 38.5H41.5L26.5 7.5H19.8Z" fill="url(#azure-right-grad)" />
  </svg>
);

export const AzureHealthIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="azure-health-left-grad" x1="18" y1="6" x2="9" y2="34" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#114A8B" />
        <stop offset="100%" stopColor="#0669BC" />
      </linearGradient>
      <linearGradient id="azure-health-right-grad" x1="22" y1="7" x2="33" y2="35" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#3CCBF4" />
        <stop offset="100%" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    {/* Azure A slightly lifted to leave room for health badge */}
    <path d="M17.5 6.5L5.5 34H14L23 12.8L17.5 6.5Z" fill="url(#azure-health-left-grad)" />
    <path d="M17.5 6.5L26.2 27.8H17L14 34H36.5L23.5 6.5H17.5Z" fill="url(#azure-health-right-grad)" />
    {/* Emerald Service Health pulse badge */}
    <circle cx="34.5" cy="34.5" r="9.5" fill="#064E3B" stroke="#34D399" strokeWidth="2" />
    <path
      d="M28.2 34.5H31.2L33 30.8L35.4 38.2L37.2 34.5H40.8"
      stroke="#6EE7B7"
      strokeWidth="2.1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export const BingIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bing-grad-1" x1="12" y1="6" x2="20" y2="42" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#2BC0A4" />
        <stop offset="100%" stopColor="#008373" />
      </linearGradient>
      <linearGradient id="bing-grad-2" x1="20" y1="18" x2="38" y2="36" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#38BDF8" />
        <stop offset="100%" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    {/* Left vertical pillar of Bing 'b' */}
    <path d="M12 6.5L19.8 9.3V33.6L12 38.5V6.5Z" fill="url(#bing-grad-1)" />
    {/* Lower-right folded ribbon of Bing 'b' */}
    <path d="M23.5 18.8L36.5 23.4V31.8L19.8 41.5L12 38.5L29.2 28.4L23.5 26.2V18.8Z" fill="url(#bing-grad-2)" />
  </svg>
);

export const GoogleMapsIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    {/* Red top-left quadrant */}
    <path d="M24 5C17.4 5 11.9 9.5 10.4 15.6L18.4 20.5C19.2 17.8 21.4 16 24 16V5Z" fill="#EA4335" />
    {/* Blue top-right quadrant */}
    <path d="M24 5V16C27.3 16 30 18.7 30 22C30 23.6 29.3 25 28.2 26.1L35.4 30.8C37.1 28.2 38 25.2 38 22C38 12.6 31.7 5 24 5Z" fill="#4285F4" />
    {/* Yellow mid-left arc */}
    <path d="M10.4 15.6C10.1 17.6 10 19.8 10 22C10 25.8 11.4 29.4 13.7 32.4L20.5 26.8C18.9 25.6 18 23.9 18 22C18 21.5 18.1 21 18.4 20.5L10.4 15.6Z" fill="#FBBC04" />
    {/* Green bottom pin tail */}
    <path d="M13.7 32.4C17.5 37.3 22 41 24 43.5C26 41 31.6 36.4 35.4 30.8L28.2 26.1C27.1 27.3 25.6 28 24 28C22.6 28 21.4 27.5 20.5 26.8L13.7 32.4Z" fill="#34A853" />
    {/* Center white circle */}
    <circle cx="24" cy="21.5" r="5" fill="#FFFFFF" />
  </svg>
);

export const Microsoft365Icon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="16.5" height="16.5" rx="2" fill="#F25022" />
    <rect x="25.5" y="6" width="16.5" height="16.5" rx="2" fill="#7FBA00" />
    <rect x="6" y="25.5" width="16.5" height="16.5" rx="2" fill="#00A4EF" />
    <rect x="25.5" y="25.5" width="16.5" height="16.5" rx="2" fill="#FFB900" />
  </svg>
);

export const OutlookIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="outlook-env-grad" x1="16" y1="22" x2="43" y2="41" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#28A8EA" />
        <stop offset="100%" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    {/* Calendar/Mail sheet top */}
    <rect x="16" y="7" width="23" height="18" rx="2.5" fill="#50D9FF" />
    <rect x="16" y="13" width="23" height="12" fill="#28A8EA" />
    <path d="M23.5 13V25M31.5 13V25M16 19H39" stroke="#0B3E78" strokeOpacity="0.28" strokeWidth="1.2" />
    {/* Envelope body */}
    <rect x="14" y="21" width="28" height="20" rx="3" fill="url(#outlook-env-grad)" />
    <path d="M14.8 22.5L28 31.5L41.2 22.5" stroke="#E0F2FE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    {/* Front dark blue 'O' tile */}
    <rect x="5" y="15" width="19" height="19" rx="3" fill="#0364B8" />
    <ellipse cx="14.5" cy="24.5" rx="4.5" ry="5.5" stroke="#FFFFFF" strokeWidth="2.5" />
  </svg>
);

export const IntuneIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="intune-cloud-grad" x1="8" y1="8" x2="40" y2="30" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#50E6FF" />
        <stop offset="100%" stopColor="#0078D4" />
      </linearGradient>
    </defs>
    {/* Microsoft Intune cloud backdrop */}
    <path
      d="M36 28H13.5C9.9 28 7 25.1 7 21.5C7 18.2 9.4 15.5 12.6 15.1C13.8 10.7 17.8 7.5 22.6 7.5C28.2 7.5 32.8 11.9 33 17.5C33.4 17.4 33.9 17.4 34.4 17.4C37.9 17.4 40.8 20.2 40.8 23.7C40.8 26.1 38.7 28 36 28Z"
      fill="url(#intune-cloud-grad)"
    />
    {/* Managed Laptop */}
    <rect x="11" y="23" width="19" height="13" rx="2" fill="#0B1E3D" stroke="#E0F2FE" strokeWidth="1.8" />
    <path d="M8.5 38H32.5" stroke="#7DD3FC" strokeWidth="2.2" strokeLinecap="round" />
    {/* Managed Mobile Device */}
    <rect x="29" y="25" width="10" height="16" rx="2" fill="#0078D4" stroke="#FFFFFF" strokeWidth="1.8" />
    <circle cx="34" cy="38" r="1" fill="#E0F2FE" />
  </svg>
);

export const AdyenIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="3" width="42" height="42" rx="10" fill="#0ABF53" />
    <text
      x="24"
      y="28.5"
      textAnchor="middle"
      fill="#FFFFFF"
      fontFamily="Inter, system-ui, -apple-system, sans-serif"
      fontWeight="800"
      fontSize="12.5"
      letterSpacing="-0.5"
    >
      adyen
    </text>
  </svg>
);

export const AppleIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 24 24" className={className || "h-9 w-9"} fill="#F8FAFC" xmlns="http://www.w3.org/2000/svg">
    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.79-.96 2.84 1.04.08 2.09-.52 2.72-1.3z" />
  </svg>
);

export const GoogleColorIcon: React.FC<{className?: string}> = ({className}) => (
  <svg viewBox="0 0 48 48" className={className || "h-9 w-9"} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path
      d="M43.6 24.5C43.6 23.1 43.5 21.7 43.2 20.4H24V28.3H35C34.5 30.8 33.1 33 30.9 34.4V39.6H37.5C41.4 36 43.6 30.7 43.6 24.5Z"
      fill="#4285F4"
    />
    <path
      d="M24 44C29.5 44 34.1 42.2 37.5 39.6L30.9 34.4C29.1 35.6 26.8 36.4 24 36.4C18.7 36.4 14.2 32.8 12.6 28H5.8V33.3C9.2 40 16.1 44 24 44Z"
      fill="#34A853"
    />
    <path
      d="M12.6 28C12.2 26.8 12 25.4 12 24C12 22.6 12.2 21.2 12.6 20V14.7H5.8C4.4 17.5 3.6 20.7 3.6 24C3.6 27.3 4.4 30.5 5.8 33.3L12.6 28Z"
      fill="#FBBC04"
    />
    <path
      d="M24 11.6C27 11.6 29.7 12.6 31.8 14.6L37.6 8.8C34.1 5.5 29.5 3.6 24 3.6C16.1 3.6 9.2 7.6 5.8 14.7L12.6 20C14.2 15.2 18.7 11.6 24 11.6Z"
      fill="#EA4335"
    />
  </svg>
);





