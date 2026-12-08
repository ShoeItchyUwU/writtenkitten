var current_word_count = 0;
var words_for_reward = 100;
var foxs_earned = 0;
var foxs_shown = 0;
var warning_shown = false;
var search_for = 'fox';
var flickr_search_term = "fox,cute";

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
	$("#foxFrame").html("<img src='" + next_fox.img_url + "' style='max-width: 500px; max-height: 400px; border-radius: 8px; margin-top: 10px;'>");
	$("#foxCredit").html("<a href='" + next_fox.page_url + "' target='_blank'>" + next_fox.alt + "</a>");
	fetch_next_fox();
}

function fetch_next_fox() {
	$.getJSON("https://randomfox.ca/floof/", function(data) {
		next_fox.img_url = data.image;
		next_fox.page_url = data.link;
		next_fox.alt = "Photo via RandomFox";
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
		var start = el.selectionStart;
		var end = el.selectionEnd;
		var value = el.value;
		el.value = value.substring(0, start) + "\t" + value.substring(end);
		el.selectionStart = el.selectionEnd = start + 1;
		e.preventDefault();
	}
}

function initPage() {
	set_search($('#search').val());
	set_title();
	restore_text();
	fetch_next_fox();
}
