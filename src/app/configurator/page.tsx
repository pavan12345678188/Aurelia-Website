import type { Metadata } from 'next';
import { RingConfiguratorClient } from '@/components/configurator/RingConfiguratorClient';

export const metadata: Metadata = {
  title: '3D Ring Configurator',
  description:
    'Design your bespoke Aurelia ring in real-time 3D. Customize yellow, rose, white gold or platinum, gemstone, cut shape, setting, and ring size.',
  alternates: { canonical: '/configurator' },
};

export default function ConfiguratorPage() {
  return <RingConfiguratorClient />;
}
