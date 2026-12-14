$(document).ready(function(){
$('.telefon').mask('(000) 000-00-00');
$('.telefon_maskeli').mask('0000000000',{placeholder:"5xxxxxxxx"});
});

$(document).on("submit","[data-ajaxform=true]", function (e) {
	var id = $(this).attr('id');
	var adata = new FormData(this);
	$('#'+id+' button[type="submit"]').attr('disabled', 'disabled');
	formgonder(id,adata);
});
$(document).on("keyup","[data-changeform] input,[data-changeform=true] textarea,[data-changeform=true] select", function (e) {
	var id = $(this).parents('form').attr('id');
	var myForm = document.getElementById(id);
	var adata = new FormData(myForm);
	$('#'+id+' button[type="submit"]').attr('disabled', 'disabled');
	formgonder(id,adata);
});
$(document).on("change","[data-changeform] input,[data-changeform=true] textarea,[data-changeform=true] select", function (e) {
	var id = $(this).parents('form').attr('id');
	var myForm = document.getElementById(id);
	var adata = new FormData(myForm);
	$('#'+id+' button[type="submit"]').attr('disabled', 'disabled');
	formgonder(id,adata);
});


$(function() {
    // Multiple images preview in browser
    var imagesPreview = function(input, placeToInsertImagePreview) {
        if (input.files) {
			$(placeToInsertImagePreview).html("");
            var filesAmount = input.files.length;
            for (i = 0; i < filesAmount; i++) {
                var reader = new FileReader();
                reader.onload = function(event) {
					image_base64 = event.target.result;
					$(placeToInsertImagePreview).prepend("<img src='"+image_base64+"' style='width:100%;object-fit:cover;'/>");
                }
                reader.readAsDataURL(input.files[i]);
            }
        }
    };

    $('[data-resimonizle=true]').on('change', function() {
		var hedef = "#onizle"+$(this).attr('name');
        imagesPreview(this, hedef);
    });
});
function formgonder(id,adata){	
	var url = $('body').attr('data-url');
	loader('#'+id+' .loader',1);
	$('#'+id+' .sonuc').html('');
	  
	  $.ajax({
		url: url+"app/Jquery/index.php?page="+id,
		data: adata,
		contentType: false,
		processData: false,
		type: "POST",
		dataType: "json",
		success: function (sonuc) {
			if(sonuc.sil!="" && typeof sonuc.sil != "undefined"){
				$('#'+id+' input:not([type="hidden"])').val('');
				$('#'+id+' textarea').val('');			
			}			
			if(sonuc.git!="" && typeof sonuc.git != "undefined"){
				git(sonuc.git);					
			}
			if(sonuc.swaluyari!="" && typeof sonuc.swaluyari != "undefined"){					
				swal(sonuc.swaluyari, {
					  icon: sonuc.swalrenk,
				});				
			}	
			
			$('#'+id+' button[type="submit"]').removeAttr('disabled');	
			loader('#'+id+' .loader',0);			
			$('#'+id+' .sonuc').html(sonuc.uyari);										
			
			if(sonuc.degis!="" && typeof sonuc.degis != "undefined"){
				degis(sonuc.degis,sonuc.degisicerik);	
			}			
			if(sonuc.basaekle!="" && typeof sonuc.basaekle != "undefined"){
				sonaekle(sonuc.basaekle,sonuc.degisicerik);	
			}			
			if(sonuc.sonaekle!="" && typeof sonuc.sonaekle != "undefined"){
				sonaekle(sonuc.sonaekle,sonuc.degisicerik);	
			}			
			if(sonuc.degisattr!="" && typeof sonuc.degisattr != "undefined"){
				degisattr(sonuc.degisattr,sonuc.etiket,sonuc.deger);	
			}		
			if(sonuc.ortamlistele!="" && typeof sonuc.ortamlistele != "undefined"){
				ortamlistele();	
			}							
		}
	  });			
}

$(document).on("click","[data-islem]", function (e) {
	var url = $('body').attr('data-url');
	var sayfa = $(this).attr('data-islem');
	var deger = $(this).attr('data-deger');
	var emin = $(this).attr('data-eminmisin');
	var buton = $(this).html();
	var span = document.createElement("btton");
	span.innerHTML='<a href="https://api.whatsapp.com/send?text=" class="btn btn-rounded btn-success text-white font-weight-bold"><img src="'+ url +'app/Themes/default/img/whatsapp-icon.png" class="mr-1" alt="">WHATSAPP İLETİŞİM</a>'
	if(emin){
		
		swal({
		  
		  title: "UYARI!",
		  text: "1- Danışmanlık süreci başlamadan önce yapılması gereken kan tahlilleri bulunmaktadır, bilgi almak için lütfen bizimle iletişime geçiniz. \n\n2- Herhangi bir hastalığınız varsa ödeme yapmadan önce bizimle iletişime geçiniz.\n\n3- Emziriyor ve bebeğiniz 6 aylıktan küçük olup yalnızca sizin sütünüz ile besleniyorsa ödeme yapmadan bizimle iletişime geçiniz.",
		  icon: "warning",
		  content: span,
		  buttons: ["Vazgeç", "Devam Et"],
		  html: true
		})
		.then((willDelete) => {
		  if (willDelete) {
			$(this).html('').attr('disabled', 'disabled');
			islemyap(sayfa,deger,buton);
		  }
		});			
		
	}else{		
		$(this).html('').attr('disabled', 'disabled');
		islemyap(sayfa,deger,buton);
	}
});
function islemyap(sayfa,deger,buton){
	var url = $('body').attr('data-url');
	
	var degerler = "deger="+deger;
	$.ajax({						
		type: "post",
		url: url+"app/Jquery/index.php?page="+sayfa,
		data: degerler,
		dataType: "json",
		success: function (sonuc){
			
			if(sonuc.uyari!="" && typeof sonuc.uyari != "undefined"){
				swal(sonuc.uyari, {
					icon: sonuc.renk,
				});				
			}
			if(sonuc.sil!="" && typeof sonuc.sil != "undefined"){
				sil(sonuc.sil);					
			}
			if(sonuc.sil2!="" && typeof sonuc.sil2 != "undefined"){
				sil(sonuc.sil2);					
			}
			if(sonuc.git!="" && typeof sonuc.git != "undefined"){
				git(sonuc.git);					
			}	
			$('[data-islem="'+sayfa+'"][data-deger="'+deger+'"]').html(buton).removeAttr('disabled');
			
			if(sonuc.degis!="" && typeof sonuc.degis != "undefined"){
				degis(sonuc.degis,sonuc.degisicerik);	
			}
			if(sonuc.degis2!="" && typeof sonuc.degis2 != "undefined"){
				degis(sonuc.degis2,sonuc.degisicerik2);	
			}	
			if(sonuc.degis3!="" && typeof sonuc.degis3 != "undefined"){
				degis(sonuc.degis3,sonuc.degisicerik3);	
			}			
			if(sonuc.basaekle!="" && typeof sonuc.basaekle != "undefined"){
				sonaekle(sonuc.basaekle,sonuc.degisicerik);	
			}			
			if(sonuc.sonaekle!="" && typeof sonuc.sonaekle != "undefined"){
				sonaekle(sonuc.sonaekle,sonuc.degisicerik);	
			}			
			if(sonuc.degisattr!="" && typeof sonuc.degisattr != "undefined"){
				degisattr(sonuc.degisattr,sonuc.etiket,sonuc.deger);	
			}		
			if(sonuc.ortamlistele!="" && typeof sonuc.ortamlistele != "undefined"){
				ortamlistele();	
			}
			
		}					
	});				
}
function sil(hedef){
	$(hedef).hide(500);
}
function sil2(hedef){
	$(hedef).hide(500);
}
function tikla(hedef){
	$(hedef).trigger('click');
}
function git(hedef){
	window.location.href = hedef;
}
function degis(hedef,icerik){
	$(hedef).html(icerik);
}
function degis2(hedef,icerik){
	$(hedef).html(icerik);
}
function degis3(hedef,icerik){
	$(hedef).html(icerik);
}
function sonaekle(hedef,icerik){
	$(hedef).prepend(icerik);
}
function basaekle(hedef,icerik){
	$(hedef).append(icerik);
}
function degisattr(hedef,etiket,deger){
	$(hedef).attr(etiket,deger);
}

function loader(alan,durum){
	if(durum>0){
		$(alan).html('<div class="alert alert-warning" role="alert">İşleminiz gerçekleştiriliyor lütfen bekleyiniz...</div>');
	}else{
		$(alan).html('');
	}
}


/*---------------- İl İlçe Getirme (.js dosyasına eklenmeli)-----------------------*/
	$('#ulke').on('change',function(e){
		var value = $(this).val();
		ilgetir(value);
	});	
	$('#il').on('change',function(e){
		var value = $(this).val();
		ilcegetir(value);
	});
	function ilcegetir(il_id){
		var url = $('body').attr('data-url');
		$.ajax({
			url: "app/Jquery/index.php?page=ilceler",
			data: "il_id="+il_id,
			type: "POST",
			success: function (sonuc) {
				$('#ilce').html(sonuc);
			}
		});		
	}
	function ilgetir(ulke_id){
		var url = $('body').attr('data-url');
		$.ajax({
			url: "app/Jquery/index.php?page=ulkeler",
			data: "ulke_id="+ulke_id,
			type: "POST",
			success: function (sonuc) {
				$('#il').html(sonuc);
			}
		});		
	}