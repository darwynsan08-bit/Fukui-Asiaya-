{ pkgs }: {
  deps = [
    pkgs.psmisc
    pkgs.pkg-config
    pkgs.pixman
    pkgs.librsvg
    pkgs.giflib
    pkgs.libjpeg
    pkgs.libpng
    pkgs.pango
    pkgs.cairo
    pkgs.util-linux
    pkgs.nodejs-16_x
  ];
}