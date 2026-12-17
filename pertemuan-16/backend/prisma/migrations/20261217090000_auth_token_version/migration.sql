-- Menambahkan versi token untuk mencabut JWT lama saat password diganti/direset.
ALTER TABLE `User` ADD COLUMN `tokenVersion` INTEGER NOT NULL DEFAULT 0;
