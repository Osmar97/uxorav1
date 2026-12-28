import assert from "node:assert/strict";
import test from "node:test";
import { changesBetween, mergeChanges, readChanges, withChanges } from "../src/content/changes.ts";
import { readEnquiry, validEmail, validPhone, whatsappNumber } from "../src/content/enquiry.ts";
import { pt } from "../src/content/texts.ts";

const place = "how.steps.1.title";
const edited = (text) => readChanges(pt, { [place]: text });
const titles = (texts) => texts.how.steps.map((step) => step.title);

test("WhatsApp numbers get the country code", () => {
  assert.equal(whatsappNumber("912 345 678"), "351912345678");
  assert.equal(whatsappNumber("+351 912 345 678"), "351912345678");
  assert.equal(whatsappNumber("00351 912 345 678"), "351912345678");
  assert.equal(whatsappNumber("+44 7700 900123"), "447700900123");
  assert.equal(whatsappNumber(""), "");
});

test("only enquiries in order are accepted", () => {
  const good = { name: " Ana ", email: "ana.lopes+site@example.com", lang: "pt" };
  assert.deepEqual(readEnquiry(good), { name: "Ana", email: good.email, phone: "", message: "", lang: "pt" });
  for (const bad of [{ name: " " }, { email: "ana" }, { email: "x%40y.pt?bcc=evil@z.pt" }, { lang: "fr" }, { message: "a".repeat(2001) }]) {
    assert.equal(readEnquiry({ ...good, ...bad }), null);
  }
});

test("a changed text never lands on another item", () => {
  const changes = edited("Proposta clara");
  assert.equal(titles(withChanges(pt, changes))[1], "Proposta clara");
  const moved = structuredClone(pt);
  moved.how.steps.unshift({ title: "Marcar", text: "Novo." });
  assert.deepEqual(withChanges(moved, changes), moved);
});

test("texts saved in the old format still show", () => {
  assert.equal(titles(withChanges(pt, { [place]: "Antigo" }))[1], "Antigo");
});

test("two people can change different texts", () => {
  const saved = mergeChanges(edited("Proposta clara"), readChanges(pt, { tagline: "Nova" }));
  const texts = withChanges(pt, saved);
  assert.equal(titles(texts)[1], "Proposta clara");
  assert.equal(texts.tagline, "Nova");
  assert.deepEqual(changesBetween(pt, texts), { [place]: "Proposta clara", tagline: "Nova" });
});

test("going back to the text of the code removes the change", () => {
  assert.deepEqual(mergeChanges(edited("Outra"), edited(pt.how.steps[1].title)), {});
  assert.deepEqual(mergeChanges({ [place]: "Antigo" }, edited(pt.how.steps[1].title)), {});
});

test("texts for places that don't exist are refused", () => {
  assert.equal(readChanges(pt, { "how.steps.9.title": "X" }), null);
  assert.equal(readChanges(pt, { [place]: " " }), null);
});

test("a phone number is optional, but what is written must be one", () => {
  for (const phone of ["", "912345678", "+351 912 345 678", "(+44) 20-7946-0958"]) assert.equal(validPhone(phone), true, phone);
  for (const phone of ["abc not phone", "12345", "912345678 ou 9x"]) assert.equal(validPhone(phone), false, phone);
});

test("an email address needs a complete domain", () => {
  for (const email of ["ana@exemplo.pt", "ana.b+c@mail.exemplo.co.uk"]) assert.equal(validEmail(email), true, email);
  for (const email of ["a@b", "ana@exemplo..pt", "ana@.pt", "ana@exemplo.pt.", "ana@a.pt?bcc=b@c.pt"]) assert.equal(validEmail(email), false, email);
});
