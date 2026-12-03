document.addEventListener('DOMContentLoaded', () => {

    // Find existing impact numbers and new financial numbers.
    const counters = document.querySelectorAll(
        '.numbers strong, .count-up'
    );

    // Respect visitors who prefer reduced motion.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        return;
    }

    // Keep the original numbers if the browser lacks this feature.
    if (!('IntersectionObserver' in window)) {
        return;
    }

    function animateNumber(counter) {

        const original = counter.textContent.trim();

        // Support numbers, currency, estimates, commas, and plus signs.
        const match = original.match(/^([$~]?)([\d,]+)(\+?)$/);

        if (!match) return;

        const prefix = match[1];

        const target = Number(match[2].replace(/,/g, ''));

        const suffix = match[3];

        // Skip invalid numbers and section numbers such as 01, 02, 03.
        if (!Number.isFinite(target) || target < 10) return;

        // Currency amounts need a larger starting difference.
        const difference = prefix === '$' ? 300 : 21;

        const start = Math.max(0, target - difference);

        // Complete the animation in approximately one second.
        const duration = 1000;

        const startTime = performance.now();

        // Display the starting number.
        counter.textContent =
            prefix + start.toLocaleString('en-US') + suffix;

        function update(currentTime) {

            const progress = Math.min(
                (currentTime - startTime) / duration, 1
            );

            // Slow down smoothly near the final number.
            const easing = 1 - Math.pow(1 - progress, 2);

            const current = Math.round(
                start + (target - start) * easing
            );

            // Preserve the currency symbol and number formatting.
            counter.textContent =
                prefix + current.toLocaleString('en-US') + suffix;

            if (progress < 1) {

                requestAnimationFrame(update);

            } else {

                counter.textContent = original;

            }

        }

        requestAnimationFrame(update);

    }

    // Detect when each number becomes visible.
    const observer = new IntersectionObserver((entries) => {

        entries.forEach(entry => {

            if (entry.isIntersecting) {

                animateNumber(entry.target);

                // Animate only once per page load.
                observer.unobserve(entry.target);

            }

        });

    }, { threshold: 0.5 });

    counters.forEach(counter => {

        observer.observe(counter);

    });

});