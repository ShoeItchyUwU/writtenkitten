var current_word_count = 0;
var words_for_reward = 100;
var foxs_earned = 0;
var foxs_shown = 0;
var warning_shown = false;
var search_for = 'fox';
var last_fox_index = -1;

var fox_files = [
	"Red_fox.jpg",
	"Red_Fox_(Vulpes_vulpes)_(4).jpg",
	"Red_fox_in_Great_Otway_National_Park_in_Victoria_(Australia)_in_2019.jpg",
	"Red_fox_(Vulpes_vulpes_crucigera)_Skalnate_Pleso.jpg",
	"Red_fox_detailed_photo.jpg",
	"European_red_fox_(Vulpes_vulpes).jpg",
	"Red_fox_(Vulpes_vulpes_crucigera)_Skalnate_Pleso_2.jpg",
	"Red_fox_image.jpg",
	"Red_Fox_2012.jpg",
	"Portrait_of_a_red_fox_in_Rautas_fj%C3%A4llurskog.jpg",
	"Red_Fox_(Vulpes_vulpes)_-British_Wildlife_Centre-8.jpg",
	"Alaska_Red_Fox_(Vulpes_vulpes).jpg",
	"Red_fox_at_Gamla.jpg"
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
	var fileName = fox_files[randomIndex];
	next_fox.img_url = "https://wikimedia.org" + fileName + "?width=500";
	next_fox.page_url = "https://commons.wikimedia.org/wiki/File:" + fileName;
	next_fox.alt = "Photo via Wikimedia Commons";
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
