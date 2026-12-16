$(function () {
  // --- 1 & 2: Sepet, Filtre ve Açılır Detay ---
  let adet = 0;
  let toplam = 0;
  let sonUrun = "";

  function guncelle() {
    $('#adet').text(adet);
    $('#toplam').text(toplam);

    if (sonUrun !== "") {
      $('#son-urun').text("| Son eklenen: " + sonUrun);
    } else {
      $('#son-urun').text("");
    }

    if (toplam >= 300) {
      $('#kargo-mesaj').text("| Kargo bedava");
    } else {
      $('#kargo-mesaj').text("");
    }
  }

  $('.ekle').on('click', function () {
    const kart = $(this).closest('.kart');
    kart.addClass('secili');
    kart.fadeTo(150, 0.5).fadeTo(150, 1);

    adet++;
    toplam += Number(kart.data('fiyat'));
    sonUrun = kart.find('h3').text();

    guncelle();
  });

  $('#temizle').on('click', function () {
    adet = 0;
    toplam = 0;
    sonUrun = "";
    $('.kart').removeClass('secili');
    guncelle();
  });

  $('.filtre').on('click', function () {
    const secim = $(this).data('kategori');
    $('.filtre').removeClass('aktif');
    $(this).addClass('aktif');
    $('.kart').hide();

    if (secim === 'hepsi') {
      $('.kart').fadeIn(300);
    } else {
      $('.kart[data-kategori="' + secim + '"]').fadeIn(300);
    }
  });

  $('.detay-dugme').on('click', function () {
    const dugme = $(this);
    const detay = dugme.siblings('.detay');

    detay.slideToggle(200, function () {
      if (detay.is(':visible')) {
        dugme.text('Gizle');
      } else {
        dugme.text('Detay');
      }
    });
  });

  $('#hepsini-kapat').on('click', function () {
    $('.detay').slideUp(200);
    $('.detay-dugme').text('Detay');
  });

  // --- 3: Sipariş Notları Listesi ---
  const MAX_KARAKTER = 40;
  const DEPO_ANAHTARI = 'siparisNotlariV1';

  function karakterSayaciniGuncelle() {
    const kalanKarakter = MAX_KARAKTER - $('#yeni').val().length;
    $('#karakterSayaci').text(kalanKarakter);
  }

  function kaydet() {
    const notlar = [];
    $('#liste li').each(function () {
      notlar.push({
        metin: $(this).find('.metin').text(),
        bitti: $(this).hasClass('bitti')
      });
    });
    localStorage.setItem(DEPO_ANAHTARI, JSON.stringify(notlar));
  }

  function say() {
    const toplamNot = $('#liste li').length;
    const biten = $('#liste li.bitti').length;
    $('#toplamNot').text(toplamNot);
    $('#kalan').text(toplamNot - biten);
    kaydet();
  }

  function satirOlustur(metin, bitti = false, animasyonlu = true) {
    const satir = $('<li></li>');
    if (bitti) {
      satir.addClass('bitti');
    }
    satir.append($('<span class="metin"></span>').text(metin));
    satir.append('<button type="button" class="sil">Sil</button>');

    if (animasyonlu) {
      satir.hide().appendTo('#liste').slideDown(200);
    } else {
      satir.appendTo('#liste');
    }
  }

  function yukle() {
    const kayit = localStorage.getItem(DEPO_ANAHTARI);
    if (!kayit) {
      say();
      return;
    }
    try {
      const notlar = JSON.parse(kayit);
      notlar.forEach(function (item) {
        satirOlustur(item.metin, Boolean(item.bitti), false);
      });
    } catch (e) {
      localStorage.removeItem(DEPO_ANAHTARI);
    }
    say();
  }

  $('#yeni').on('input', karakterSayaciniGuncelle);

  $('#form').on('submit', function (olay) {
    olay.preventDefault();
    const metin = $('#yeni').val().trim();

    if (metin === '') {
      $('#uyari').stop(true, true).slideDown(200).delay(1500).slideUp(200);
      return;
    }

    const ayniVarMi = $('#liste li .metin').toArray().some(function (el) {
      return $(el).text().toLowerCase() === metin.toLowerCase();
    });

    if (ayniVarMi) {
      $('#uyari').text('Bu not zaten listede var.').stop(true, true).slideDown(200).delay(1500).slideUp(200, function () {
        $(this).text('Boş not eklenemez.');
      });
      return;
    }

    satirOlustur(metin, false, true);
    $('#yeni').val('').focus();
    karakterSayaciniGuncelle();
    say();
  });

  $('#liste').on('click', '.metin', function () {
    $(this).closest('li').toggleClass('bitti');
    say();
  });

  $('#liste').on('click', '.sil', function () {
    $(this).closest('li').slideUp(200, function () {
      $(this).remove();
      say();
    });
  });

  $('#tamamlananSil').on('click', function () {
    $('#liste li.bitti').slideUp(150, function () {
      $(this).remove();
      say();
    });
  });

  karakterSayaciniGuncelle();
  yukle();
});