import { NativeModule, requireOptionalNativeModule } from 'expo';

import { StartOptions, TickMicModuleEvents } from './TickMic.types';

declare class TickMicModule extends NativeModule<TickMicModuleEvents> {
  getPermissionStatus(): 'granted' | 'denied' | 'undetermined';
  requestPermission(): Promise<boolean>;
  /** Starts capture; resolves with the actual hardware sample rate. */
  start(options: StartOptions): Promise<number>;
  stop(): void;
}

// optional: the module is Apple-only, so other platforms get null instead of a crash at launch
export default requireOptionalNativeModule<TickMicModule>('TickMic');
