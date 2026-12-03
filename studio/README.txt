The studio: where the dashboard's pictures, films and handwriting come from.
The website doesn't use anything in this folder. Don't upload it to the server.

You need Node 24 and Google Chrome (the path to Chrome is in kit/kit.js).

Pictures and films (3D scenes, in pictures/scenes.js). In the folder studio/pictures:
  node shot.js accounts 912 528 60                                a quick look, saved in out/
  node stills.js ../../assets/pictures/mega 420 accounts          the finished picture
  node film.js accounts 3 130 24                                  its film, saved in out/ (copy it next to the picture)
  node film.js received,expenses 3 130 24 1200 520                the two entry forms
  node film.js reports 3 130 24 1120 1000                         the reports picture
  node film.js store-desk,hrm-desk 3 110 25 1120 1000             the departments' Reports panels
  node match.js ../../assets/pictures/mega out accounts           checks that the film begins and ends as the picture

Handwriting (the welcome). The words are in hand/out/build.html. In the folder studio/hand:
  node build.js                                                   the letters and the way the pen goes through them
  node hand-file.js ../../assets/js/hand.js                       writes them for the website

Made with: three.js and opentype.js and mp4-muxer (MIT licence), Great Vibes and Montserrat (SIL Open Font Licence).
