import { useState } from 'react';
import { PRESET_SERVICES } from '../presets';

interface ServiceIconProps {
  iconKey: string;
  name: string;
  size?: number;
}

export function ServiceIcon({ iconKey, name, size = 36 }: ServiceIconProps) {
  const [prevIconKey, setPrevIconKey] = useState(iconKey);
  const [extIndex, setExtIndex] = useState<number>(0);
  const extensions = ['svg', 'png'];

  if (prevIconKey !== iconKey) {
    setPrevIconKey(iconKey);
    setExtIndex(0);
  }

  const preset = PRESET_SERVICES.find((p) => p.iconKey === iconKey);
  const bgColor = preset ? preset.color : '#475569';
  const radius = `${Math.round(size * 0.28)}px`;

  if (iconKey && iconKey !== 'custom' && extIndex < extensions.length) {
    return (
      <img
        src={`/icons/${iconKey}.${extensions[extIndex]}`}
        alt={name}
        onError={() => setExtIndex((prev) => prev + 1)}
        style={{
          width: `${size}px`,
          height: `${size}px`,
          borderRadius: radius,
          objectFit: 'cover',
          flexShrink: 0,
          backgroundColor: '#ffffff',
          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
        }}
      />
    );
  }

  return (
    <div
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: radius,
        backgroundColor: bgColor,
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: `${Math.round(size * 0.42)}px`,
        flexShrink: 0,
        boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
      }}
      aria-label={name}
    >
      {name.slice(0, 1)}
    </div>
  );
}