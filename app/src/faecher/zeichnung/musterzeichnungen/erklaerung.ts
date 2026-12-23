import { WELLE_SCHRITTE } from './welle-erklaerung';
import { RAEDER_SCHRITTE } from './raeder-erklaerung';
import { VORRICHTUNG_SCHRITTE } from './vorrichtung-erklaerung';
import { EINZELTEILE_SCHRITTE } from './einzelteile-erklaerung';
import { GUSS_SCHRITTE } from './guss-erklaerung';
import { SCHWEISSEN_SCHRITTE } from './schweissen-erklaerung';
import { KUNSTSTOFF_SCHRITTE } from './kunststoff-erklaerung';
import { GRUPPEN_SCHRITTE } from './gruppen-erklaerung';
import type { SchrittMap } from '../../../core/erklaerung';

export const SCHRITTE: SchrittMap = { ...WELLE_SCHRITTE, ...RAEDER_SCHRITTE, ...VORRICHTUNG_SCHRITTE, ...EINZELTEILE_SCHRITTE, ...GUSS_SCHRITTE, ...SCHWEISSEN_SCHRITTE, ...KUNSTSTOFF_SCHRITTE, ...GRUPPEN_SCHRITTE };
