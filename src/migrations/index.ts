import * as migration_20261221_163325_initial from './20261221_163325_initial';
import * as migration_20261221_165723_more_frames from './20261221_165723_more_frames';
import * as migration_20261222_092818_product_qr from './20261222_092818_product_qr';

export const migrations = [
  {
    up: migration_20261221_163325_initial.up,
    down: migration_20261221_163325_initial.down,
    name: '20261221_163325_initial',
  },
  {
    up: migration_20261221_165723_more_frames.up,
    down: migration_20261221_165723_more_frames.down,
    name: '20261221_165723_more_frames',
  },
  {
    up: migration_20261222_092818_product_qr.up,
    down: migration_20261222_092818_product_qr.down,
    name: '20261222_092818_product_qr'
  },
];
