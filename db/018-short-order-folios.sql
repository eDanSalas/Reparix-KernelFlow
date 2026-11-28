ALTER TABLE reparix.orders
  ALTER COLUMN folio SET DEFAULT ('RPX-' || nextval('reparix.order_folio_seq')::text);

UPDATE reparix.orders
SET folio = 'RPX-' || ltrim(substr(folio, 5), '0')
WHERE folio ~ '^RPX-0[0-9]{11}$';

ALTER TABLE reparix.orders
  ADD CONSTRAINT orders_folio_format CHECK (folio ~ '^RPX-[1-9][0-9]{0,11}$');
