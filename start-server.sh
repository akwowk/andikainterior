#!/bin/bash
# Script untuk menjalankan Express server dengan akses network penuh
# Gunakan ini untuk testing lokal saat upload hybrid storage
cd "$(dirname "$0")"
exec node server/index.js

