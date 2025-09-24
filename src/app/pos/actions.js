// src/app/pos/actions.js
"use server";

import "server-only";

import {
  getOpenSession as _getOpenSession,
  openStore as _openStore,
  addOrderToSession as _addOrderToSession,
  closeStore as _closeStore,
} from "@/services/pos";

import { opnameAdjust as _opnameAdjust } from "@/services/stock";
import { manufactureQuick as _manufactureQuick } from "@/services/mrp";

/** Get an OPENED POS session (auto-opens if in opening_control) */
export async function getOpenSession() {
  return _getOpenSession();
}

/** Open a new POS session (ensures state becomes 'opened') */
export async function openStore() {
  return _openStore();
}

/** Add a paid order to the current open POS session */
export async function addOrderToSession(cart) {
  return _addOrderToSession(cart);
}

/** Move the open POS session to closing_control and close/post entries */
export async function closeStore() {
  return _closeStore();
}

/** Adjust on-hand qty (opname) and apply inventory for a product */
export async function opnameAdjust(args) {
  return _opnameAdjust(args);
}

/**
 * Create & finish a Manufacturing Order for a product using a given BoM.
 * Follows the docs’ exact sequence (create → confirm → start → write qty → confirm).
 */
export async function manufactureQuick(args) {
  return _manufactureQuick(args);
}
