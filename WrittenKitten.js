var current_word_count = 0;
var words_for_reward = 100;
var foxs_earned = 0;
var foxs_shown = 0;
var warning_shown = false;
var search_for = 'fox';
var last_fox_index = -1;

var fox_files = [
	"https://images.unsplash.com/photo-1760463306206-b2fa488a7a44?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1760007417622-9d662ee3e211?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://plus.unsplash.com/premium_photo-1669310457639-7dfa238f30bf?q=80&w=1171&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://plus.unsplash.com/premium_photo-1664299180176-197d578e38c5?q=80&w=818&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1604417389023-3018ace0afbf?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1644125003076-ce465d331769?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1605101479435-005f9c563944?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1792692465905-3182727af631?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://plus.unsplash.com/premium_photo-1661963813924-d75bc5202873?q=80&w=1193&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1621206593424-6e4e8f6336e9?q=80&w=734&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1619148189616-013b06952c04?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1470165511815-34e78ff7a111?q=80&w=2072&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1484312152213-d713e8b7c053?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1601237638950-cf0c4c46c37d?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://plus.unsplash.com/premium_photo-1664299499486-0855b1d9e22d?q=80&w=1183&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1506657047594-19a6c6a72bd0?q=80&w=1169&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
	"https://images.unsplash.com/photo-1470093851219-69951fcbb533?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"
];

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
	if (!next_fox.img_url) {
		fetch_next_fox();
	}
	var imgEl = document.getElementById("foxImage");
	var creditEl = document.getElementById("foxCredit");
	if (imgEl) {
		imgEl.innerHTML = "<img src='" + next_fox.img_url + "' style='max-width: 100%; max-height: 450px; border-radius: 8px;'>";
	}
	if (creditEl) {
		creditEl.innerHTML = "<a href='" + next_fox.page_url + "' target='_blank'>" + next_fox.alt + "</a>";
	}
	fetch_next_fox();
}

function fetch_next_fox() {
	var randomIndex = Math.floor(Math.random() * fox_files.length);
	if (randomIndex === last_fox_index && fox_files.length > 1) {
		randomIndex = (randomIndex + 1) % fox_files.length;
	}
	last_fox_index = randomIndex;
	next_fox.img_url = fox_files[randomIndex];
	next_fox.page_url = "https://unsplash.com";
	next_fox.alt = "Photo via Unsplash";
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
	} else {
		search_for = searchTerm + ',cute';
	}
	set_title();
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
