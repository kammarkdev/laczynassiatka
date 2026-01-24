interface CountryFlagProps {
  countryCode: string;
  className?: string;
  size?: number;
}

// Simple country flag component using emoji flags
// For production, you might want to use a flag icon library
export function CountryFlag({ countryCode, className = "", size = 20 }: CountryFlagProps) {
  // Convert country code to flag emoji
  const getFlagEmoji = (code: string): string => {
    const codePoints = code
      .toUpperCase()
      .split("")
      .map((char) => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  };

  return (
    <span className={className} style={{ fontSize: `${size}px` }} role="img" aria-label={`Flag of ${countryCode}`}>
      {getFlagEmoji(countryCode)}
    </span>
  );
}

