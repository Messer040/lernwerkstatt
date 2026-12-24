import { ERKL } from '../../erkl-texte';
import type { Kapitel } from '../../../core/types';
import { eq, f, l, m } from '../../../core/text';
import { AUFGABEN } from './aufgaben';
import { ABWECHSLUNG } from './abwechslung';
import { AUFGABEN_ZWEILASTEN } from './zweilasten';
import { AUFGABEN_AP } from './ap';

// Formelzeichen und Namen wie im Tabellenbuch Metall S. 42–46 (σ_z, σ_d, τ_a, σ_b, τ_t, S_erf, W, W_p, ν).
export const festigkeit: Kapitel = {
  id: 'festigkeit',
  title: 'Festigkeitslehre rechnen',
  kurz: 'Zug, Druck, Flächenpressung, Abscherung, Biegung, Torsion: Spannung, Sicherheitszahl, Querschnitt',
  formeln: [
    { name: 'Kreisfläche', f: eq('S = π · ' + l('d') + '² : 4 ≈ 0,8 · ' + l('d') + '²'), g: 'Rohr: S = π : 4 · (D² − d²)' },
    { name: 'Zugspannung, Druckspannung', f: eq('σ_z = ' + f('F') + ' : S') + ' · ' + eq('σ_d = ' + f('F') + ' : S'), g: 'σ in N/mm², F in N, S in mm²' },
    { name: 'Zulässige Spannung', f: eq('σ_z zul = R_e : ν') + ' · ' + eq('σ_d zul = σ_dF : ν'), g: 'Stahl: Quetschgrenze σ_dF ≈ R_e. Gusseisen: σ_d zul = σ_dB : ν mit σ_dB = 2,5 · R_m (GJL), 1,5 · R_m (GJM), 1,3 · R_m (GJS)' },
    { name: 'Erforderliche Querschnittsfläche', f: eq('S_erf = ' + f('F') + ' : σ_z zul'), g: 'dann d = √(4 · S_erf : π) und aufrunden' },
    { name: 'Sicherheitszahl ν', f: eq('ν = R_e : σ_z'), g: 'zäh: 1,5 (Spannungsnachweis), 1,7 (Vordimensionierung). Spröde gegen Bruch: 2,0 und 2,1' },
    { name: 'Flächenpressung', f: eq('p = ' + f('F') + ' : A') + ' · ' + eq('A_erf = ' + f('F') + ' : p_zul'), g: 'Zapfen, Bolzen: projizierte Fläche A = d · l. Richtwert p_zul = R_e : 1,2. 1 N/mm² = 100 N/cm²' },
    { name: 'Abscherung', f: eq('τ_a = ' + f('F') + ' : S') + ' · ' + eq('τ_a zul = τ_aF : ν'), g: 'S = alle Scherflächen (zweischnittig: 2 · π · d² : 4). Stahl: τ_aF ≈ 0,6 · R_e' },
    { name: 'Lochen und Stanzen', f: eq('S = U · s') + ' · ' + eq(f('F') + ' = S · τ_aB'), g: 'U = Länge der Schnittlinie, s = Blechdicke. Rundes Loch: S = π · d · s (Mantel), nicht die Kreisfläche' },
    { name: 'Biegung', f: eq('σ_b = ' + m('M_b') + ' : W') + ' · ' + eq('σ_b zul = σ_bF : ν'), g: 'M_b = F · l (eingespannt), F · l : 4 (zwei Stützen, F in der Mitte), F · a · b : l (F ausserhalb der Mitte). Stahl: σ_bF ≈ 1,2 · R_e' },
    { name: 'Biegemoment bei zwei Kräften', f: eq(f('F_A') + ' = (F₁ · (b + c) + F₂ · c) : l') + ' · ' + eq(m('M_b1') + ' = ' + f('F_A') + ' · a') + ' · ' + eq(m('M_b(x)') + ' = ' + f('F_A') + ' · x − F₁ · (x − a)'), g: 'Grösstes M_b immer unter einer Kraft. F · l : 4 nur für eine Kraft in der Mitte' },
    { name: 'Axiales Widerstandsmoment W', f: eq('W = b · h² : 6') + ' · ' + eq('W = π · ' + l('d') + '³ : 32'), g: 'Rechteck: h liegt in Kraftrichtung. Hochkant hält mehr als flach. Rohr: W = π · (D⁴ − d⁴) : (32 · D)' },
    { name: 'Torsion', f: eq('τ_t = ' + m('M_t') + ' : W_p') + ' · ' + eq('W_p = π · ' + l('d') + '³ : 16'), g: 'τ_t zul = τ_tF : ν, Stahl: τ_tF ≈ 0,7 · R_e. M_t = F · r = 9550 · P : n (N·m, kW, 1/min)' },
  ],
  karten: [
    { id: 'zug', title: 'Zug', ziel: 'Du rechnest Querschnitt, Zugspannung, Sicherheitszahl und den nötigen Durchmesser, auch bei Seilen und Ketten und als Vordimensionierung.' },
    { id: 'druck', title: 'Druck', ziel: 'Du rechnest Druckspannung, zulässige Druckkraft und erforderliche Fläche, auch bei Rohren, mit cm² und MN und bei Gusseisen.', hilfreich: ['zug'] },
    { id: 'flaeche', title: 'Flächenpressung', ziel: 'Du rechnest p = F : A in N/mm² und N/cm², die projizierte Fläche an Zapfen und Bolzen und die Pressung in einer Prismenführung.', hilfreich: ['druck'] },
    { id: 'scher', title: 'Abscherung', ziel: 'Du erkennst ein- und zweischnittige Verbindungen und rechnest Scherspannung, zulässige Scherkraft und Bolzendurchmesser.', hilfreich: ['zug'] },
    { id: 'biegung', title: 'Biegung', ziel: 'Du rechnest Biegemoment, Widerstandsmoment und Biegespannung bei Kragträger und Achse, auch mit zwei Kräften und an beliebiger Stelle, und vergleichst flach und hochkant.', hilfreich: ['zug'] },
    { id: 'torsion', title: 'Torsion', ziel: 'Du rechnest Torsionsmoment, polares Widerstandsmoment, Torsionsspannung und den nötigen Wellendurchmesser.', hilfreich: ['biegung'] },
  ],
  erkl: ERKL['festigkeit'],
  aufgaben: [...AUFGABEN, ...AUFGABEN_ZWEILASTEN, ...AUFGABEN_AP, ...ABWECHSLUNG],
};
