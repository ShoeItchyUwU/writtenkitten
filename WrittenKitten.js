var current_word_count = 0;
var words_for_reward = 100;
var foxs_earned = 0;
var foxs_shown = 0;
var warning_shown = false;
var search_for = 'fox';
var flickr_search_term = "fox,cute";

var warning;
if (typeof localStorage == "undefined") {
	warning = "warning-no-ls";
} else {
	warning = "warning-ls";
}

var next_fox = {
	img_url: '',
	page_url: '',
	alt: ''
};

function word_count(text, wc) {
	if (typeof localStorage != "undefined") {
		localStorage.text = text;
	}
	
	if (current_word_count >= 10 && warning_shown == false) {
		show_warning();
	}
	
	text = text.replace(/^\s*|\s*$/g,'');
	text = text.replace(/\s+/g,' ');
	var words = text === "" ? [] : text.split(" ");
	wc.value = words.length;
	current_word_count = wc.value;
	
	var displayEl = document.getElementById("displayWords");
	if (displayEl) displayEl.innerHTML = wc.value;
	
	foxs_earned = current_word_count / words_for_reward;
	if (foxs_earned >= ((foxs_shown * 1) + 1)) {
		show_fox();
	}
}

function show_warning() {
	var warnEl = document.getElementById(warning);
	if (warnEl) warnEl.style.display = "block";
}

function hide_warning(immediate) {
	var warnEl = document.getElementById(warning);
	if (warnEl) warnEl.style.display = "none";
	warning_shown = true;
}

function show_fox() {
	hide_warning(true);
	foxs_shown++;
	if (next_fox.img_url) {
		render_fox(next_fox.img_url, next_fox.page_url, next_fox.alt);
		fetch_next_fox();
	} else {
		fetch_next_fox(true);
	}
}

function render_fox(imgUrl, pageUrl, altText) {
	var imgEl = document.getElementById("foxImage");
	var creditEl = document.getElementById("foxCredit");
	if (imgEl) {
		imgEl.innerHTML = "<img src='" + imgUrl + "' style='max-width: 100%; max-height: 450px; border-radius: 8px;'>";
	}
	if (creditEl) {
		creditEl.innerHTML = "<a href='" + pageUrl + "' target='_blank'>" + altText + "</a>";
	}
}

function fetch_next_fox(showImmediately) {
	var animal = search_for.replace(',cute', '') || 'fox';
	var query = encodeURIComponent(animal + " wildlife");
	var apiUrl = "https://wikimedia.org" + query + "&gsrnamespace=6&gsrlimit=30&prop=imageinfo&iiprop=url&iiurlwidth=500&format=json&origin=*";

	fetch(apiUrl)
		.then(function(response) { return response.json(); })
		.then(function(data) {
			if (data && data.query && data.query.pages) {
				var pages = Object.values(data.query.pages).filter(function(p) {
					return p.imageinfo && p.imageinfo[0] && (p.imageinfo[0].thumburl || p.imageinfo[0].url);
				});
				if (pages.length > 0) {
					var randomPage = pages[Math.floor(Math.random() * pages.length)];
					var info = randomPage.imageinfo[0];
					next_fox.img_url = info.thumburl || info.url;
					next_fox.page_url = info.descriptionurl;
					next_fox.alt = "Photo via Wikimedia Commons";
					if (showImmediately) {
						render_fox(next_fox.img_url, next_fox.page_url, next_fox.alt);
						fetch_next_fox(false);
					}
				}
			}
		})
		.catch(function(err) {
			console.error("Error fetching image:", err);
		});
}

function set_reward(howmany) {
	words_for_reward = howmany;
	foxs_earned = current_word_count / howmany;
	foxs_shown = parseInt(foxs_earned);
}

function set_search(searchTerm) {
	var tmp = getParameterByName("search");
	if (tmp) {
		tmp = tmp.replace(/</g, "&lt;").replace(/>/g, "&gt;");
		search_for = tmp;
		flickr_search_term = tmp + ',cute';
	} else {
		search_for = searchTerm + ',cute';
	}
	set_title();
	fetch_next_fox();
}

function set_title() {
	var titleFoxEl = document.getElementById("titlefox");
	var titleSearchEl = document.getElementById("titleSearch");
	if (search_for != "fox,cute") {
		if (titleFoxEl) titleFoxEl.innerHTML = "<strike>fox!</strike>";
		if (titleSearchEl) titleSearchEl.innerHTML = "&nbsp;" + search_for.replace(',cute','') + "!";
	} else {
		if (titleFoxEl) titleFoxEl.innerHTML = "fox!";
		if (titleSearchEl) titleSearchEl.innerHTML = "";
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
	if (typeof localStorage != "undefined" && localStorage.text) {
		var writeEl = document.getElementById("writearea");
		if (writeEl) writeEl.value = localStorage.text;
	}
}

function tabs(e) {
	if (e.keyCode === 9) {
		var el = e.target;
		var start = el.selectionStart;
		var end = el.selectionEnd;
		var value = el.value;
		el.value = value.substring(0, start) + "\t" + value.substring(end);
		el.selectionStart = el.selectionEnd = start + 1;
		e.preventDefault();
	}
}

function initPage() {
	var searchEl = document.getElementById("search");
	set_search(searchEl ? searchEl.value : "fox");
	set_title();
	restore_text();
	fetch_next_fox();
}
