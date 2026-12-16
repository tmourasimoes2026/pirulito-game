.include "hdr.asm"

.section ".rodata1" superfree

bg_tiles:
.incbin "bg_condo.pic"
bg_tiles_end:

bg_pal:
.incbin "bg_condo.pal"
bg_pal_end:

.ends

.section ".rodata2" superfree

bg_map:
.incbin "bg_condo.map"
bg_map_end:

.ends

.section ".rodata3" superfree

spr_tiles:
.incbin "sprites.pic"
spr_tiles_end:

spr_pal:
.incbin "sprites.pal"
spr_pal_end:

.ends
