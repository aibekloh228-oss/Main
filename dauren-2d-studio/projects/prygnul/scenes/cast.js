// cast.js — по одному сигнатурному цвету на героя, одинаковому во всех кадрах.
export const MAX  = { top: 'hoodie',    color: '#d64a33', head: 'none' };                                     // герой, красно-оранжевое худи
export const JAKE = { top: 'tshirt',    color: '#3a6ea5', head: 'cap', headColor: '#f2c21a' };               // друг: синяя футболка + жёлтая кепка
export const ZOE  = { top: 'tracksuit', color: '#8a5ad6', head: 'ponytail', headColor: '#2a1830' };          // подруга: фиолетовый костюм + хвост
export const KID  = { top: 'none', head: 'none', kid: true };                                                  // ребёнок в магазине
export const FAN  = { top: 'none', head: 'none' };                                                             // толпа — чистая тень
export const CAST = [MAX, JAKE, ZOE];
