import Svg, { Circle, Path, Rect } from 'react-native-svg';

/** Line icons drawn for Tickly on a 24-unit grid (1.7 stroke, round ends). */
export type IconName =
  | 'measure' | 'watch' | 'log' | 'journal' | 'plus' | 'close' | 'trash' | 'chevron' | 'back' | 'link'
  | 'star' | 'starFill' | 'check' | 'share' | 'mic' | 'wrench' | 'radio' | 'cloud' | 'info' | 'archive' | 'pencil' | 'install' | 'gear';

export function Icon({ name, size = 22, color, strokeWidth = 1.7 }: { name: IconName; size?: number; color: string; strokeWidth?: number }) {
  const p = { stroke: color, strokeWidth, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, fill: 'none' };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {(() => {
        switch (name) {
          case 'measure': // balance wheel with hairspring
            return (
              <>
                <Circle cx={12} cy={12} r={8.6} {...p} />
                <Path d="M12 12 m0 -1.2 a1.2 1.2 0 1 1 -1.2 1.2 a2.6 2.6 0 1 1 2.6 2.6 a4 4 0 1 1 -4 -4" {...p} />
                <Path d="M12 3.4v-1.4M20.6 12h1.4M12 20.6v1.4M3.4 12H2" {...p} />
              </>
            );
          case 'watch':
            return (
              <>
                <Path d="M9 5.5l.7-3h4.6l.7 3M9 18.5l.7 3h4.6l.7-3" {...p} />
                <Circle cx={12} cy={12} r={6.6} {...p} />
                <Path d="M12 8.6V12l2.2 1.4M19.2 11v2" {...p} />
              </>
            );
          case 'log': // drift line on a grid
            return (
              <>
                <Path d="M3.5 4v16.5H20" {...p} />
                <Path d="M6.5 15.5l3.6-3.2 3 2 5.4-6" {...p} />
                <Circle cx={18.5} cy={8.3} r={1.2} {...p} />
              </>
            );
          case 'journal':
            return (
              <>
                <Rect x={4.5} y={3} width={15} height={18} rx={2.2} {...p} />
                <Path d="M8.5 3v18M11.5 8h5M11.5 11.5h5M11.5 15h3" {...p} />
              </>
            );
          case 'plus': return <Path d="M12 5v14M5 12h14" {...p} />;
          case 'close': return <Path d="M6.5 6.5l11 11M17.5 6.5l-11 11" {...p} />;
          case 'trash': return <Path d="M4.5 7h15M9.5 7V4.8h5V7M6.5 7l.9 12.2a1.8 1.8 0 0 0 1.8 1.6h5.6a1.8 1.8 0 0 0 1.8-1.6L17.5 7M10 10.5v6.5M14 10.5v6.5" {...p} />;
          case 'chevron': return <Path d="M9.5 5.5l6.5 6.5-6.5 6.5" {...p} />;
          case 'back': return <Path d="M14.5 5.5L8 12l6.5 6.5" {...p} />;
          case 'link': return <Path d="M13.5 4.5h6v6M19.5 4.5l-8.5 8.5M17 14v4.2a1.3 1.3 0 0 1-1.3 1.3H5.8a1.3 1.3 0 0 1-1.3-1.3V8.3A1.3 1.3 0 0 1 5.8 7H10" {...p} />;
          case 'star':
          case 'starFill':
            return <Path d="M12 3.6l2.5 5.2 5.7.8-4.1 4 1 5.6L12 16.5l-5.1 2.7 1-5.6-4.1-4 5.7-.8z" {...p} fill={name === 'starFill' ? color : 'none'} />;
          case 'check': return <Path d="M5 12.5l4.3 4.3L19 7" {...p} />;
          case 'share': return <Path d="M12 3.5v11M8 7.5l4-4 4 4M6.5 11H5.8a1.3 1.3 0 0 0-1.3 1.3v6.9a1.3 1.3 0 0 0 1.3 1.3h12.4a1.3 1.3 0 0 0 1.3-1.3v-6.9a1.3 1.3 0 0 0-1.3-1.3h-.7" {...p} />;
          case 'install': return <Path d="M12 3.5v10.5M8 10l4 4 4-4M5 16.5v2.2a1.8 1.8 0 0 0 1.8 1.8h10.4a1.8 1.8 0 0 0 1.8-1.8v-2.2" {...p} />;
          case 'mic': return <Path d="M12 3.5a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0v-5a3 3 0 0 1 3-3zM6 11.5a6 6 0 0 0 12 0M12 17.5v3" {...p} />;
          case 'wrench': return <Path d="M14.6 4.2a4.6 4.6 0 0 0-5.3 6.2L3.9 15.8a1.9 1.9 0 0 0 2.7 2.7l5.4-5.4a4.6 4.6 0 0 0 6.2-5.3l-2.8 2.8-2.6-.6-.6-2.6z" {...p} />;
          case 'radio': return <Path d="M12 13.5v7M9.2 10.7a4 4 0 0 1 5.6 0M6.6 8.1a7.6 7.6 0 0 1 10.8 0M4 5.5a11.3 11.3 0 0 1 16 0" {...p} />;
          case 'cloud': return <Path d="M7.2 18.5h10a3.8 3.8 0 0 0 .5-7.6 5.6 5.6 0 0 0-10.8-1.1A4.4 4.4 0 0 0 7.2 18.5z" {...p} />;
          case 'info': return (<><Circle cx={12} cy={12} r={8.5} {...p} /><Path d="M12 11v5.5M12 7.6v.1" {...p} /></>);
          case 'archive': return <Path d="M4 5h16v4H4zM5.5 9v9.7A1.3 1.3 0 0 0 6.8 20h10.4a1.3 1.3 0 0 0 1.3-1.3V9M10 13h4" {...p} />;
          case 'pencil': return <Path d="M15.5 4.5l4 4L9 19H5v-4zM13 7l4 4" {...p} />;
          case 'gear': return (<><Circle cx={12} cy={12} r={3} {...p} /><Path d="M12 2.8v2.4M12 18.8v2.4M21.2 12h-2.4M5.2 12H2.8M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7M18.5 18.5l-1.7-1.7M7.2 7.2L5.5 5.5" {...p} /><Circle cx={12} cy={12} r={6.6} {...p} /></>);
        }
      })()}
    </Svg>
  );
}
