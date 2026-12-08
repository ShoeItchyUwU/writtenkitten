var current_word_count = 0;
var words_for_reward = 100;
var foxs_earned = 0;
var foxs_shown = 0;
var warning_shown = false;
var search_for = 'fox';
var flickr_search_term = "fox,cute"

var valid_licenses="4,5,7";

/*
4 - Attribution License (http://creativecommons.org/licenses/by/2.0/)
5 - Attribution-ShareAlike License (http://creativecommons.org/licenses/by-sa/2.0/)
7 - No known copyright restrictions (http://flickr.com/commons/usage/)
*/

var warning;
if (typeof localStorage == "undefined") {
	warning = "#warning-no-ls";
} else {
	warning = "#warning-ls";
}

var next_fox = {
	img_url: '',
	page_url: '',
	alt: '',
	sharefb: '',
	sharetwitter: ''
};

//Get license info
var license_url = "https://api.flickr.com/services/rest/?format=json&method=flickr.photos.licenses.getInfo&api_key=5dfc80756edad8d0566cf40f0909324e&jsoncallback=?";
var custom_shorts = {"No known copyright restrictions": "Flickr Commons"};
var license_list = [];
$.getJSON(license_url, function(data) {
	if (data.stat == "ok") {
		$.each(data.licenses.license,function(idx,el) {
			licdata = {"name": el.name,"url": el.url};
			//Assign short
			if(shortcc = licdata.url.match(/creativecommons\.org\/licenses\/([^\/]+)\//)) {
			licdata["shortname"] = 'CC-' + shortcc[1].toUpperCase();
			} else if(custshort = custom_shorts[licdata.name]) {
			licdata["shortname"] = custshort;
			} else {
			licdata["shortname"] = licdata.name;
			}
			
			license_list[el.id] = licdata;
		});
	}
});

function word_count(text, wc) {
	if (typeof localStorage != "undefined") {
		localStorage.text = text;
	}
	
	if (current_word_count >= 10 && warning_shown == false) {
		show_warning();
	}
	
	text = text.replace(/^\s*|\s*$/g,''); //removes whitespace from front and end
	text = text.replace(/\s+/g,' '); // collapse multiple consecutive spaces
	var words = text.split(" ");
	wc.value = words.length;
	current_word_count = wc.value = words.length;
	$("#displayWords").html(wc.value);
	foxs_earned = current_word_count / words_for_reward;
	if (foxs_earned >= ((foxs_shown*1)+1)) {
		
		if(current_word_count > 90 && current_word_count < 110){
			if($('#search').val() != search_for){
				search_for = $('#search').val();
				flickr_search_term = $('#search').val(); + ',cute';
			}
			fetch_next_fox();
		}
		
		show_fox();
		
	}
}

function show_warning() {
	$(warning).fadeIn("slow");
}

function hide_warning(immediate) {
	if (immediate == true) {
		$(warning).hide();
	} else {
		$(warning).fadeOut("slow");
	}
	warning_shown = true;
}

function show_fox() {
	hide_warning(true);
	foxs_shown++;
	$("#foxFrame").css("background-image", "url(" + next_fox.img_url + ")");
	console.log(next_fox.img_url);
	$("#foxCredit").html("<a href='" + next_fox.page_url + "'>" + next_fox.alt + "</a><br><a href='" + next_fox.sharefb + "'>Share on Facebook</a><br><a href='" + next_fox.sharetwitter + "'>Share on Twitter</a>");
	console.log($("#foxCredit").html);
	fetch_next_fox();
}

function fetch_next_fox() {
	if (getParameterByName("search")) {
		// if they are using a URL param, take them very literally. They
		// generally know what they're doing.
		search_for = getParameterByName("search");
		flickr_search_term = search_for + ',cute';
	} else {
		// add "cute" to search if item is selected from dropdown. it just
		// works better that way.
		flickr_search_term = search_for;
	}

	var flickr_url = "https://api.flickr.com/services/rest/?api_key=0fa41c7f9709b1d850756011e09bbef6&format=json&sort=interestingness-desc&method=flickr.photos.search&license=" + valid_licenses + "&extras=owner_name,license&tags=" + flickr_search_term + "&tag_mode=all&jsoncallback=?";

	$.getJSON(flickr_url, function(data) {
		if (data.stat == "ok") {
			var i = Math.ceil(Math.random() * data.photos.photo.length);
			var photo = data.photos.photo[i];
			console.log(photo);
			if(photo.owner) {
				if(photo.owner == "jus10h" || photo.owner == "evaindia" || photo.owner == "gailhampshire" || photo.owner == 'gails_pictures' || photo.owner.includes('rachel swallow') || photo.owner == 'falconghost' || photo.owner == 'sebilden' || photo.title.includes('AI artwork')){
					//console.log('skipping banned owners ' + photo.owner);
					fetch_next_fox();
					return false;
				}
			}
			
			var attrib = "";
			if (license = license_list[photo.license]) {
				if (license.url) {
					attrib = " (<a href=\"" + license.url + "\">" + license.shortname + "</a>)";
				} else {
					attrib = " (" + license.shortname + ")";
				}
			}
			next_fox.img_url = "http://farm" + photo.farm + ".static.flickr.com/" + photo.server + "/" + photo.id + "_" + photo.secret + "_z.jpg";
			next_fox.page_url = "http://www.flickr.com/photos/" + photo.owner + "/" + photo.id;
			next_fox.alt = photo.title + " by " + photo.owner + attrib;
			next_fox.sharefb = 'https://www.facebook.com/sharer.php?u=' + next_fox.page_url;
			next_fox.sharetwitter = 'https://twitter.com/intent/tweet?url=' + next_fox.page_url + '&text=Check out the cute ' + search_for + ' I found on writtenfox.co!';
			$("#nextfox").attr("src", next_fox.img_url);
		}
	});
}

function set_reward(howmany) {
	words_for_reward = howmany;
	foxs_earned = current_word_count / howmany;
	foxs_shown = parseInt(foxs_earned);
}

function set_search(searchTerm) {
	if (tmp = getParameterByName("search")) {
		tmp.replace(/</g, "&lt;").replace(/>/g, "&gt;"); // sanitize
		search_for = tmp;
		flickr_search_term = tmp + ',cute';
	} else {
		search_for = searchTerm + ',cute';
	}
	
	set_title();
}

function set_title() {
	if (search_for != "fox,cute") {
		$("#titlefox").html("<strike>fox!</strike>");
		$("#titleSearch").html("&nbsp;" + search_for.replace(',cute','') + "!");
	}
	else {
		$("#titlefox").html("fox!");
		$("#titleSearch").html("");
	}
}

function getParameterByName(name) {
	name = name.replace(/[\[]/, "\\\[").replace(/[\]]/, "\\\]");
	var regexS = "[\\?&]" + name + "=([^&#]*)";
	var regex = new RegExp(regexS);
	var results = regex.exec(window.location.href);
	if (results == null) {
		return "";
	} else {
		return decodeURIComponent(results[1].replace(/\+/g, " "));
	}
}

function restore_text() {
	if (typeof localStorage != "undefined") { 
		$("#writearea").attr("value", localStorage.text);
	}
}

function tabs(e) {
	if(e.keyCode === 9) { // if tab
		var el = e.target;

		// get caret position or selection
		var start = el.selectionStart;
		var end = el.selectionEnd;
		
		var value = el.value;
		
		// set text to: text before caret + tab + text after caret
		el.valuse = value.substring(0, start
					+ "\t"
					+ value.substring(end));
		
		// reset caret position
		el.selectionStart = el.selectionEnd = start + 1;
		
		// keep focus
		e.preventDefault();
	}
}

function initPage() {
	set_search($('#search').val());
	set_title();
	restore_text();
}
