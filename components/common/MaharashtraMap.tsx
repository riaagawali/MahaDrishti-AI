import React, { useState, useMemo } from 'react';
import { ServiceRequest, Priority } from '../../types';
import { Icon } from './Icon';

interface MapProps {
  requests: ServiceRequest[];
  selectedDistrict: string | null;
  onSelectDistrict: (district: string | null) => void;
}

// Simplified district paths for a stylized map of Maharashtra
const districts: { [key: string]: string } = {
    'Mumbai': "M100,150 L105,152 L103,158 L98,155 Z",
    'Thane': "M106,145 L112,146 L110,154 L104,151 Z", // North-east of Mumbai
    'Raigad': "M104,160 L110,162 L108,168 L102,165 Z", // South of Mumbai
    'Pune': "M115,165 L125,160 L130,170 L120,175 Z",
    'Satara': "M110,180 L120,178 L125,185 L115,190 Z",
    'Kolhapur': "M110,192 L118,190 L122,198 L113,200 Z", // South of Satara
    'Solapur': "M132,178 L142,175 L145,185 L135,188 Z", // South-east of Pune
    'Nashik': "M100,120 L110,115 L115,125 L105,130 Z",
    'Aurangabad': "M140,140 L150,135 L155,145 L145,150 Z",
    'Nagpur': "M180,130 L190,125 L195,135 L185,140 Z",
};

const districtPositions: { [key: string]: { x: number; y: number } } = {
    'Mumbai': { x: 101, y: 154 },
    'Thane': { x: 108, y: 149 },
    'Raigad': { x: 106, y: 164 },
    'Pune': { x: 122, y: 167 },
    'Satara': { x: 117, y: 183 },
    'Kolhapur': { x: 116, y: 195 },
    'Solapur': { x: 138, y: 181 },
    'Nashik': { x: 107, y: 122 },
    'Aurangabad': { x: 147, y: 142 },
    'Nagpur': { x: 187, y: 132 },
};

const getPriority = (score: number): Priority => {
    if (score > 90) return Priority.Critical;
    if (score > 75) return Priority.High;
    if (score > 50) return Priority.Medium;
    return Priority.Low;
};

const priorityColors: Record<Priority, string> = {
    [Priority.Critical]: 'text-red-500',
    [Priority.High]: 'text-orange-400',
    [Priority.Medium]: 'text-yellow-400',
    [Priority.Low]: 'text-blue-400',
};


export const MaharashtraMap: React.FC<MapProps> = ({ requests, selectedDistrict, onSelectDistrict }) => {
  const [hoveredDistrict, setHoveredDistrict] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ content: string; x: number; y: number } | null>(null);

  const criticalCounts = useMemo(() => {
    const counts = Object.keys(districts).reduce((acc, district) => {
      acc[district] = 0;
      return acc;
    }, {} as { [key: string]: number });

    requests.forEach(req => {
      if (req.priorityScore > 90 && counts.hasOwnProperty(req.district)) {
        counts[req.district]++;
      }
    });
    return counts;
  }, [requests]);

  const getDistrictFill = (district: string) => {
    if (selectedDistrict === district) return 'fill-secondary/80';
    if (hoveredDistrict === district) return 'fill-primary/60';
    return 'fill-slate-700';
  };

  const handleMouseEnter = (e: React.MouseEvent, name: string) => {
    setHoveredDistrict(name);
    const count = criticalCounts[name] || 0;
    const issueText = count === 1 ? 'Issue' : 'Issues';
    setTooltip({
      content: `${name}: ${count} Critical ${issueText}`,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (tooltip) {
      setTooltip(t => (t ? { ...t, x: e.clientX, y: e.clientY } : null));
    }
  };

  const handleMouseLeave = () => {
    setHoveredDistrict(null);
    setTooltip(null);
  };
  
  // A simple projection to map lat/lng to SVG coordinates
  const project = (lat: number, lng: number) => {
    // These are arbitrary scaling factors to fit points onto the stylized map SVG
    const x = (lng - 72) * 18;
    const y = (22 - lat) * 25;
    return { x, y };
  };

  return (
    <>
      <svg viewBox="80 100 140 120" className="w-full h-full bg-surface">
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="1.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        {Object.entries(districts).map(([name, path]) => {
          const { x, y } = districtPositions[name];
          const isHovered = hoveredDistrict === name;
          return (
            <g 
                key={name} 
                onClick={() => onSelectDistrict(selectedDistrict === name ? null : name)}
                onMouseEnter={(e) => handleMouseEnter(e, name)}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="cursor-pointer"
                style={{
                  transformOrigin: `${x}px ${y}px`,
                  transition: 'transform 0.2s ease-in-out',
                  transform: isHovered ? 'scale(1.15)' : 'scale(1)',
                }}
            >
              <path
                d={path}
                className={`transition-all duration-200 ${getDistrictFill(name)}`}
                stroke="#4f46e5"
                strokeWidth={isHovered ? 0.7 : 0.5}
              />
               <text 
                 x={x} y={y} 
                 className="text-[4px] font-semibold fill-text-primary pointer-events-none" 
                 textAnchor="middle"
                 dominantBaseline="middle"
                >
                    {name}
                </text>
            </g>
          );
        })}

        {requests.map(request => {
          const { x, y } = project(request.coordinates.lat, request.coordinates.lng);
          const priority = getPriority(request.priorityScore);
          const color = priorityColors[priority];
          
          return (
              <g key={request.id} transform={`translate(${x}, ${y})`} className="pointer-events-none">
                   <path 
                      d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
                      className={`${color} opacity-70`}
                      transform="scale(0.2) translate(-12, -22)"
                      style={priority === Priority.Critical ? { filter: 'url(#glow)' } : {}}
                   />
              </g>
          )
        })}
      </svg>
      {tooltip && (
        <div
          className="absolute bg-surface border border-slate-600 rounded-md px-3 py-1.5 text-sm text-text-primary shadow-lg pointer-events-none z-10 animate-fade-in"
          style={{
            transform: `translate(${tooltip.x + 15}px, ${tooltip.y + 15}px)`,
          }}
        >
          {tooltip.content}
        </div>
      )}
    </>
  );
};