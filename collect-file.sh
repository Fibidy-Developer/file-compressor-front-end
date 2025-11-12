#!/bin/bash

# Script untuk mengumpulkan semua file dari project frontend
# Usage: ./collect-files.sh

OUTPUT_FILE="collected-files.txt"
SRC_DIR="src"

# Warna untuk output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}Starting file collection...${NC}"

# Hapus file output jika sudah ada
rm -f "$OUTPUT_FILE"

# Header
echo "================================================" > "$OUTPUT_FILE"
echo "COLLECTED FILES - $(date)" >> "$OUTPUT_FILE"
echo "Project: file-compressor-frontend" >> "$OUTPUT_FILE"
echo "================================================" >> "$OUTPUT_FILE"
echo "" >> "$OUTPUT_FILE"

# Tambahkan struktur folder
echo "Folder Structure:" >> "$OUTPUT_FILE"
echo "================================================" >> "$OUTPUT_FILE"
tree "$SRC_DIR" -I 'node_modules|.next|.git' >> "$OUTPUT_FILE" 2>/dev/null || find "$SRC_DIR" -type f \( -name "*.tsx" -o -name "*.ts" -o -name "*.css" \) | sort >> "$OUTPUT_FILE"
echo "" >> "$OUTPUT_FILE"
echo "================================================" >> "$OUTPUT_FILE"
echo "" >> "$OUTPUT_FILE"

# Function untuk proses file
process_file() {
    local file=$1
    local relative_path=${file#$SRC_DIR/}
    
    echo -e "${BLUE}Processing: $relative_path${NC}"
    
    echo "" >> "$OUTPUT_FILE"
    echo "// ==================== $relative_path ====================" >> "$OUTPUT_FILE"
    cat "$file" >> "$OUTPUT_FILE"
    echo "" >> "$OUTPUT_FILE"
}

# Collect all TypeScript/TSX files
echo -e "${YELLOW}Collecting TypeScript/TSX files...${NC}"
find "$SRC_DIR" -type f \( -name "*.ts" -o -name "*.tsx" \) ! -name "*.d.ts" | sort | while read -r file; do
    process_file "$file"
done

# Collect CSS files
echo -e "${YELLOW}Collecting CSS files...${NC}"
find "$SRC_DIR" -type f -name "*.css" | sort | while read -r file; do
    process_file "$file"
done

# Count total files
TOTAL_FILES=$(find "$SRC_DIR" -type f \( -name "*.ts" -o -name "*.tsx" -o -name "*.css" \) ! -name "*.d.ts" | wc -l)

echo "" >> "$OUTPUT_FILE"
echo "================================================" >> "$OUTPUT_FILE"
echo "END OF COLLECTION - Total files: $TOTAL_FILES" >> "$OUTPUT_FILE"
echo "================================================" >> "$OUTPUT_FILE"

echo -e "${GREEN}Done! Output saved to: $OUTPUT_FILE${NC}"
echo -e "${GREEN}Total files collected: $TOTAL_FILES${NC}"