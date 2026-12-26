import React, {useEffect, useState} from 'react';
import {getCachedModelSrc, resolveCardModel} from '../game/modelCutout';

interface UnitModelProps {
  id: string;
  alt: string;
  className?: string;
}

/**
 * Renders the floating 3D standee artwork matching the EXACT card illustration:
 * - For high-res raster anime cards, extracts & caches a transparent cutout PNG from the exact card JPG.
 * - For SVG cards, renders the exact same SVG creature drawing, colors, ink borders, and ability accents.
 */
export const UnitModel: React.FC<UnitModelProps> = ({id, alt, className = ''}) => {
  const [state, setState] = useState(() => getCachedModelSrc(id));

  useEffect(() => {
    let active = true;
    const initial = getCachedModelSrc(id);
    setState(initial);
    if (initial.isRaster && !initial.isCutoutReady) {
      void resolveCardModel(id).then((cutoutUrl) => {
        if (active) {
          setState({src: cutoutUrl, isCutoutReady: true, isRaster: true});
        }
      });
    }
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <img
      src={state.src}
      alt={alt}
      draggable={false}
      referrerPolicy="no-referrer"
      className={`${className} ${
        state.isRaster
          ? state.isCutoutReady
            ? 'model-cutout'
            : 'model-pending'
          : 'model-svg'
      }`.trim()}
    />
  );
};
