#!/bin/sh
# Chép Màn chính và Tạo nhân vật từ bản gốc (giao-dien/) sang trang map. Sửa bản gốc rồi chạy file này.
cd "$(dirname "$0")/../choi" && for d in man-chinh tao-nhan-vat; do mkdir -p $d && cp ../../../giao-dien/$d/trang/* $d/; done
