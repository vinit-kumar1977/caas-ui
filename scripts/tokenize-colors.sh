
find "$1" -name "*.jsx" -not -path "*/components/ui/*" -print0 | xargs -0 sed -i -E \
 -e 's/\bbg-white\b/bg-card/g' \
 -e 's/\bbg-(slate|gray)-(50|100)\b/bg-muted/g' \
 -e 's/\bhover:bg-(slate|gray)-(50|100|200)\b/hover:bg-accent/g' \
 -e 's/\bborder-(slate|gray)-(100|200|300)\b/border-border/g' \
 -e 's/\btext-(slate|gray)-(400|500|600)\b/text-muted-foreground/g' \
 -e 's/\btext-(slate|gray)-(700|800|900)\b/text-foreground/g' \
 -e 's/\btext-black\b/text-foreground/g'