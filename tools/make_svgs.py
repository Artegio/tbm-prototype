"""Writes the vector assets exported from Figma (page «Фин», section «Макеты · обновлённый стиль»)
into img/ic/*.svg, rebuilds the facade illustration from raw vector geometry, and renders app icons.
Run once: python3 tools/make_svgs.py  (from the repo root)."""
import json, os, cairosvg

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IC = os.path.join(ROOT, "img", "ic")
os.makedirs(IC, exist_ok=True)

INK = "#1D2020"

S = {}
# 755:46430 — "+" inside the search field
S["plus-dark"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.003 4.00098V20.0009M20.003 12.0009H4.00299" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#1D2020"/></svg>'
# 755:46432 — rings around the "+"
S["rings"] = '<svg width="62" height="62" viewBox="0 0 62 62" fill="none" xmlns="http://www.w3.org/2000/svg"><circle opacity="0.2" cx="31" cy="31" r="15.5" stroke-width="4" stroke="#00A8BD"/><circle opacity="0.1" cx="31" cy="31" r="22.25" stroke-width="4" stroke="#00A8BD"/><circle opacity="0.05" cx="31" cy="31" r="29" stroke-width="4" stroke="#00A8BD"/></svg>'
# 768:9000 — chevron next to the firm name
S["chev-down-white"] = '<svg width="10" height="6" viewBox="0 0 10 6" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M1.05753 1.05762L4.55753 4.05762L8.05753 1.05762" stroke-width="1.5" stroke-linecap="square" stroke="white"/></svg>'
# 768:9003 — notifications (dot unified to orange token)
S["bell"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14 2.5191C13.3467 2.50651 12.679 2.5 12 2.5C9.02653 2.5 6.26878 2.62488 3.99795 2.83797C3.10975 2.92132 2.40035 3.60654 2.30236 4.49324C2.11103 6.2244 2 8.28649 2 10.5C2 12.7135 2.11103 14.7756 2.30236 16.5068C2.40035 17.3935 3.10963 18.0787 3.99783 18.162C5.2074 18.2755 6.55512 18.364 8 18.4219V20.7701C8 21.1732 8.32679 21.5 8.72991 21.5C8.90419 21.5 9.07273 21.4376 9.20503 21.3242L12.5 18.4988C15.2825 18.4857 17.8593 18.3631 20.0024 18.162C20.8906 18.0786 21.5996 17.3935 21.6976 16.5068C21.889 14.7756 22 12.7135 22 10.5C22 10.3324 21.9994 10.1657 21.9981 10" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M22 5C22 6.38071 20.8807 7.5 19.5 7.5C18.1193 7.5 17 6.38071 17 5C17 3.61929 18.1193 2.5 19.5 2.5C20.8807 2.5 22 3.61929 22 5Z" fill="#FC541E" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#FC541E"/></svg>'
# 768:9013 — chevron right
S["chev-right"] = '<svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M7.5 5L12.5 10L7.5 15" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="#1D2020"/></svg>'
# 670:10004 — gallery dots (inactive dots unified to line token)
S["dots"] = '<svg width="25" height="7" viewBox="0 0 25 7" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="3.5" cy="3.5" r="3" fill="#00A8BD" stroke="#00A8BD"/><circle cx="12.5" cy="3.5" r="3.5" fill="#E2E4E4"/><circle cx="21.5" cy="3.5" r="3.5" fill="#E2E4E4"/></svg>'
# 670:10011 — in stock
S["check"] = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M14.6667 7.99992C14.6667 4.31802 11.6819 1.33325 7.99999 1.33325C4.31809 1.33325 1.33333 4.31802 1.33333 7.99992C1.33333 11.6818 4.31809 14.6666 7.99999 14.6666C11.6819 14.6666 14.6667 11.6818 14.6667 7.99992Z" stroke-width="1.5" stroke="#00A8BD"/><path d="M5.33333 8.33333L6.99999 10L10.6667 6" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="#00A8BD"/></svg>'
# 670:10029 — "+" in the beige «В заявку» button
S["plus-white"] = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M8.00067 2.66724V13.3339" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M13.334 8.00073H2.66733" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" stroke="white"/></svg>'
# tab bar (I768:9307;…) — drawn without baked opacity, opacity is set in CSS
S["tab-home"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 1.75C12.4889 1.75 12.9641 1.91104 13.3525 2.20801L20.6709 7.80371L20.7949 7.9043C21.3995 8.42487 21.75 9.18525 21.75 9.98828V19.5C21.75 21.0188 20.5188 22.25 19 22.25H5C3.48122 22.25 2.25 21.0188 2.25 19.5V9.98828C2.25002 9.13184 2.64883 8.32401 3.3291 7.80371L10.6475 2.20801L10.7969 2.10254C11.1547 1.87285 11.5722 1.75 12 1.75ZM17 12.5C16.4477 12.5 16 12.9477 16 13.5V17.5C16 18.0523 16.4477 18.5 17 18.5C17.5523 18.5 18 18.0523 18 17.5V13.5C18 12.9477 17.5523 12.5 17 12.5Z" fill="white"/></svg>'
S["tab-catalog"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2.25 6.75C2.25 9.23528 4.26472 11.25 6.75 11.25C9.23528 11.25 11.25 9.23528 11.25 6.75C11.25 4.26472 9.23528 2.25 6.75 2.25C4.26472 2.25 2.25 4.26472 2.25 6.75Z" fill="white"/><path d="M12.75 6.90039C12.75 9.38569 14.7647 11.4004 17.25 11.4004C19.7353 11.4004 21.75 9.38569 21.75 6.90039C21.75 4.41509 19.7353 2.40039 17.25 2.40039C14.7647 2.40039 12.75 4.41509 12.75 6.90039Z" fill="white"/><path d="M2.25 17.25C2.25 19.7353 4.26472 21.75 6.75 21.75C9.23528 21.75 11.25 19.7353 11.25 17.25C11.25 14.7647 9.23528 12.75 6.75 12.75C4.26472 12.75 2.25 14.7647 2.25 17.25Z" fill="white"/><path d="M20.0335 19.7335L21.9 21.6002M20.966 16.9335C20.966 18.9954 19.2946 20.6669 17.233 20.6669C15.1714 20.6669 13.5 18.9954 13.5 16.9335C13.5 14.8717 15.1714 13.2002 17.233 13.2002C19.2946 13.2002 20.966 14.8717 20.966 16.9335Z" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/></svg>'
S["tab-calc"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.7627 1.23535C14.3842 1.23535 15.7012 1.2329 16.7363 1.37207C17.8002 1.51513 18.715 1.82442 19.4443 2.55371C20.1736 3.28302 20.482 4.1978 20.625 5.26172C20.7642 6.29693 20.7627 7.61372 20.7627 9.23535V14.7598C20.7627 16.3812 20.7641 17.6982 20.625 18.7334C20.4819 19.7974 20.1737 20.713 19.4443 21.4424C18.7151 22.1715 17.8001 22.48 16.7363 22.623C15.7012 22.7622 14.3842 22.7598 12.7627 22.7598H11.2373C9.61571 22.7598 8.29889 22.7622 7.26368 22.623C6.19985 22.48 5.28495 22.1715 4.55567 21.4424C3.82635 20.713 3.51708 19.7974 3.37403 18.7334C3.23492 17.6982 3.23731 16.3811 3.23731 14.7598V9.23535C3.23731 7.61377 3.23487 6.29692 3.37403 5.26172C3.51708 4.19773 3.82634 3.28304 4.55567 2.55371C5.285 1.82438 6.1997 1.51512 7.26368 1.37207C8.29888 1.2329 9.61573 1.23535 11.2373 1.23535H12.7627ZM7.98731 16.9853C7.43503 16.9853 6.98731 17.4331 6.98731 17.9853C6.98731 18.5376 7.43503 18.9853 7.98731 18.9853C8.5396 18.9853 8.98731 18.5376 8.98731 17.9853C8.98731 17.4331 8.5396 16.9853 7.98731 16.9853ZM11.9873 16.9853C11.435 16.9853 10.9873 17.4331 10.9873 17.9853C10.9873 18.5376 11.435 18.9853 11.9873 18.9853C12.5396 18.9853 12.9873 18.5376 12.9873 17.9853C12.9873 17.4331 12.5396 16.9853 11.9873 16.9853ZM15.9873 16.9853C15.435 16.9853 14.9873 17.4331 14.9873 17.9853C14.9873 18.5376 15.435 18.9853 15.9873 18.9853C16.5396 18.9853 16.9873 18.5376 16.9873 17.9853C16.9873 17.4331 16.5396 16.9853 15.9873 16.9853ZM7.98731 12.9853C7.43503 12.9853 6.98731 13.4331 6.98731 13.9853C6.98731 14.5376 7.43503 14.9853 7.98731 14.9853C8.5396 14.9853 8.98731 14.5376 8.98731 13.9853C8.98731 13.4331 8.5396 12.9853 7.98731 12.9853ZM11.9873 12.9853C11.435 12.9853 10.9873 13.4331 10.9873 13.9853C10.9873 14.5376 11.435 14.9853 11.9873 14.9853C12.5396 14.9853 12.9873 14.5376 12.9873 13.9853C12.9873 13.4331 12.5396 12.9853 11.9873 12.9853ZM15.9873 12.9853C15.435 12.9853 14.9873 13.4331 14.9873 13.9853C14.9873 14.5376 15.435 14.9853 15.9873 14.9853C16.5396 14.9853 16.9873 14.5376 16.9873 13.9853C16.9873 13.4331 16.5396 12.9853 15.9873 12.9853ZM11.2373 3.23535C9.55925 3.23535 8.40124 3.23741 7.53028 3.35449C6.68808 3.46772 6.26553 3.67198 5.96974 3.96777C5.67394 4.26357 5.46969 4.68611 5.35646 5.52832C5.24529 6.35534 5.23779 7.44119 5.23731 8.98535H18.7627C18.7622 7.44121 18.7547 6.35534 18.6436 5.52832C18.5303 4.68624 18.326 4.26356 18.0303 3.96777C17.7345 3.67199 17.3119 3.46772 16.4697 3.35449C15.5988 3.2374 14.4407 3.23535 12.7627 3.23535H11.2373Z" fill="white"/><path d="M15.9873 7.11133C16.5396 7.11133 16.9873 6.66362 16.9873 6.11133C16.9873 5.55905 16.5396 5.11133 15.9873 5.11133H12.9873C12.435 5.11133 11.9873 5.55905 11.9873 6.11133C11.9873 6.66361 12.435 7.11133 12.9873 7.11133H15.9873Z" fill="white"/></svg>'
S["tab-profile"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12.9313 16.0569C15.2947 16.2009 17.3377 17.4018 18.4984 19.1511L11.9984 21.6001L5.5 19.1511C6.66598 17.3796 8.71722 16.1376 11.0617 16.0325C11.3547 16.0194 11.6652 16.0083 11.9984 16L12.9313 16.0569Z" fill="white" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M14.9961 10C14.9961 11.6569 13.6529 13 11.9961 13C10.3392 13 8.99609 11.6569 8.99609 10C8.99609 8.34315 10.3392 7 11.9961 7C13.6529 7 14.9961 8.34315 14.9961 10Z" fill="white" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M22 12C22 17.5228 17.5228 22 12 22C6.47715 22 2 17.5228 2 12C2 6.47715 6.47715 2 12 2C17.5228 2 22 6.47715 22 12Z" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/></svg>'
S["tab-cart"] = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 3H4.5L6.72878 16.8185C6.88509 17.7876 7.72163 18.5 8.70327 18.5H21" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M8.25 22C9.2165 22 10 21.2165 10 20.25C10 19.2835 9.2165 18.5 8.25 18.5C7.2835 18.5 6.5 19.2835 6.5 20.25C6.5 21.2165 7.2835 22 8.25 22Z" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M17.25 22C18.2165 22 19 21.2165 19 20.25C19 19.2835 18.2165 18.5 17.25 18.5C16.2835 18.5 15.5 19.2835 15.5 20.25C15.5 21.2165 16.2835 22 17.25 22Z" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round" stroke="white"/><path d="M20 15H12C11.4477 15 11 14.5523 11 14V11.5C11 10.9477 11.4477 10.5 12 10.5H20C20.5523 10.5 21 10.9477 21 11.5V14C21 14.5523 20.5523 15 20 15Z" fill="white"/><path d="M18 8.5H10C9.44772 8.5 9 8.0523 9 7.5V5C9 4.44772 9.44772 4 10 4H18C18.5523 4 19 4.44772 19 5V7.5C19 8.0523 18.5523 8.5 18 8.5Z" fill="white"/></svg>'
# 768:9203 — window sash illustration (strokes unified to ink, highlight fill to teal-light)
S["calc-window"] = open(os.path.join(ROOT, "tools", "calc_window.svg")).read() if os.path.exists(os.path.join(ROOT, "tools", "calc_window.svg")) else None
S["calc-drawer"] = open(os.path.join(ROOT, "tools", "calc_drawer.svg")).read() if os.path.exists(os.path.join(ROOT, "tools", "calc_drawer.svg")) else None

# ТБМ logo pieces (767:8399) — house, T, Б, М; plus the light sweep on the roof
LOGO_HOUSE = "M76.439 0H68.2662C65.4438 0.05847 63.562 1.7541 62.7977 3.80055L49.5674 40.2274H57.2116C59.9165 40.2274 62.2683 38.8241 63.0914 36.3099L70.383 16.7809L81.0257 45.9575H26.0471L42.6877 0H40.7473C37.5721 0 35.808 1.98798 35.2201 3.68361L18.4031 49.8165C16.9331 53.9094 20.0495 57.3004 23.7539 57.4174H88.9047C93.3739 57.4174 95.8432 53.3247 94.2557 49.1149L76.439 0ZM38.8656 40.2274C41.3941 40.2859 43.9813 38.5902 44.8045 36.1345L58.0347 0H53.0366C50.273 0 48.0386 1.81257 47.3918 4.03443L34.1616 40.2274H38.8656Z"
LOGO_T = "M4.52754 74.6078C4.05713 74.5496 2.76352 74.9587 2.05791 76.713L-0.000106812 81.7412H11.1132V102.966H22.5793V81.7412H31.2818V74.6078H4.52754Z"
LOGO_B = "M53.6832 85.249H45.0983V81.8578H59.2107C61.9743 81.7408 63.2087 76.7127 64.2674 74.6074H36.3959C34.9846 74.4905 34.0438 75.251 33.8086 76.7127V102.907H52.566C62.915 102.907 65.3843 98.4632 65.3843 94.312C65.4436 89.6342 62.2094 85.249 53.6832 85.249ZM49.5672 96.8263H45.0395V91.3886H49.3907C52.0368 91.3886 53.154 92.6164 53.154 94.2538C53.0952 96.0076 51.8604 96.8263 49.5672 96.8263Z"
LOGO_M = "M101.607 74.608H96.2563H96.1975C94.7276 74.608 93.7277 75.3685 93.2576 76.7133L89.4353 87.3549V74.5498H82.3794H77.0284H76.9696C75.4997 74.5498 74.5003 75.3098 74.0297 76.6545L64.5039 102.791H69.6199C71.2661 102.791 72.4423 102.206 73.0298 100.744L78.087 86.4774V102.849H88.9648C90.6115 102.849 91.7877 102.148 92.3752 100.744L97.3737 86.6531V102.791H108.722V74.5498L101.607 74.608Z"
LOGO_SWEEP = "M154.5 -15.4502H156.789L111.012 76.1054H108.723L154.5 -15.4502Z"
json.dump({"house": LOGO_HOUSE, "t": LOGO_T, "b": LOGO_B, "m": LOGO_M, "sweep": LOGO_SWEEP},
          open(os.path.join(ROOT, "tools", "logo_paths.json"), "w"), indent=1)

logo_full = f'<svg width="109" height="103" viewBox="0 0 108.722 103" fill="none" xmlns="http://www.w3.org/2000/svg"><g fill="white" fill-rule="evenodd"><path d="{LOGO_HOUSE}"/><path d="{LOGO_T}"/><path d="{LOGO_B}"/><path d="{LOGO_M}"/></g></svg>'
S["logo-white"] = logo_full

# --- facade illustration (768:9243) rebuilt from vector geometry; colours mapped to tokens ---
FAC = json.load(open(os.path.join(ROOT, "tools", "facade.json")))
TOK = {"#1d2020": INK, "#d9f2f5": "#D9F2F5", "#daeff1": "#D9F2F5"}
parts = []
for v in FAC["out"]:
    (a, c, e), (b, d, f) = v["m"]
    fill = "none"
    fill_op = ""
    if v["fill"]:
        col = v["fill"][0]
        if "@" in col:
            col, op = col.split("@"); fill_op = f' fill-opacity="{op}"'
        fill = TOK.get(col, col)
    stroke = TOK.get(v["stroke"][0], v["stroke"][0]) if v["stroke"] else "none"
    for p in v["paths"]:
        rule = ' fill-rule="evenodd"' if p["w"] == "EVENODD" else ""
        f2 = fill if p["w"] != "NONE" else "none"
        parts.append(f'<path transform="matrix({a} {b} {c} {d} {e} {f})" d="{p["d"]}" fill="{f2}"{fill_op if f2!="none" else ""}{rule} stroke="{stroke}" stroke-width="{v["sw"]}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>')
S["calc-facade"] = f'<svg width="128" height="121" viewBox="0 0 128 121" fill="none" xmlns="http://www.w3.org/2000/svg">{"".join(parts)}</svg>'

for k, v in S.items():
    if v:
        open(os.path.join(IC, k + ".svg"), "w").write(v)

# --- app icons: teal square + white logo (as on the phone home screen mock) ---
def icon(size, pad_ratio=0.195, rounded=False):
    lw = size * (1 - 2 * pad_ratio)
    sc = lw / 108.722
    lh = 103 * sc
    x = (size - lw) / 2; y = (size - lh) / 2
    r = size * 0.2237 if rounded else 0
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 {size} {size}">'
           f'<rect width="{size}" height="{size}" rx="{r}" fill="#00A8BD"/>'
           f'<g transform="translate({x} {y}) scale({sc})" fill="white" fill-rule="evenodd">'
           f'<path d="{LOGO_HOUSE}"/><path d="{LOGO_T}"/><path d="{LOGO_B}"/><path d="{LOGO_M}"/></g></svg>')
    return svg

for size, name in [(180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
    cairosvg.svg2png(bytestring=icon(size).encode(), write_to=os.path.join(ROOT, "img", name))
# maskable: more padding so the logo survives Android's circular mask
cairosvg.svg2png(bytestring=icon(512, 0.27).encode(), write_to=os.path.join(ROOT, "img", "icon-maskable-512.png"))
open(os.path.join(ROOT, "img", "favicon.svg"), "w").write(icon(64, 0.18, rounded=True))
print("ok", sorted(os.listdir(IC)))
