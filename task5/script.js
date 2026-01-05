(function () {
	function randomColor() {
		var r = Math.floor(Math.random() * 256);
		var g = Math.floor(Math.random() * 256);
		var b = Math.floor(Math.random() * 256);
		return 'rgb(' + r + ', ' + g + ', ' + b + ')';
	}

	function wireBackgroundButton() {
		var button = document.getElementById('colorToggleBtn');
		if (!button) return;
		button.addEventListener('click', function () {
			var color = randomColor();
			document.body.style.backgroundColor = color;
			var main = document.querySelector('.site-main');
			if (main) {
				main.style.backgroundColor = color;
			}
		});
	}

	function setStatus(message, isError) {
		var statusEl = document.getElementById('postsStatus');
		if (!statusEl) return;
		statusEl.textContent = message || '';
		statusEl.setAttribute('data-error', isError ? 'true' : 'false');
	}

	function renderPosts(posts) {
		var list = document.getElementById('postsList');
		if (!list) return;
		list.innerHTML = '';
		list.setAttribute('aria-busy', 'false');

		posts.forEach(function (post) {
			var li = document.createElement('li');
			li.className = 'post-card';
			var title = document.createElement('h4');
			title.className = 'post-title';
			title.textContent = post.title;
			var body = document.createElement('p');
			body.className = 'post-body';
			body.textContent = post.body;
			li.appendChild(title);
			li.appendChild(body);
			list.appendChild(li);
		});
	}

	function fetchPosts() {
		var list = document.getElementById('postsList');
		if (!list) return;
		list.setAttribute('aria-busy', 'true');
		setStatus('Loading latest posts…');

		fetch('https://jsonplaceholder.typicode.com/posts?_limit=5')
			.then(function (res) {
				if (!res.ok) throw new Error('Network response was not ok');
				return res.json();
			})
			.then(function (data) {
				renderPosts(data);
				setStatus('');
			})
			.catch(function (err) {
				setStatus('Failed to load posts. Please try again later.', true);
				var listEl = document.getElementById('postsList');
				if (listEl) listEl.setAttribute('aria-busy', 'false');
				console.error(err);
			});
	}

	document.addEventListener('DOMContentLoaded', function () {
		wireBackgroundButton();
		fetchPosts();
	});
})();


