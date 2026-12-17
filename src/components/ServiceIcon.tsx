import React from 'react';
import { RotateCw, Layers, Grid, Compass, Truck, Shovel } from 'lucide-react';
import type { ServiceItem } from '../types';

interface ServiceIconProps {
  iconName: ServiceItem['iconName'];
  className?: string;
}

export const ServiceIcon: React.FC<ServiceIconProps> = ({
  iconName,
  className = 'w-4 h-4 text-agri-800',
}) => {
  switch (iconName) {
    case 'RotateCw':
      return <RotateCw className={className} />;
    case 'Layers':
      return <Layers className={className} />;
    case 'Grid':
      return <Grid className={className} />;
    case 'Shovel':
      return <Shovel className={className} />;
    case 'Compass':
      return <Compass className={className} />;
    case 'Truck':
      return <Truck className={className} />;
  }
};
