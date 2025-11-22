// script.js
document.addEventListener("DOMContentLoaded", () => {
    gsap.registerPlugin(ScrollTrigger);

    // --- 1. SVG Logo 路径数据 ---
    // 这里用一个简单的五角星路径代替 import，你可以替换成原本 logo.js 里的内容
    // 这是一个示例 SVG Path (简单的多边形)
    const logoData = "M150,0 L190,110 L300,110 L210,170 L250,280 L150,220 L50,280 L90,170 L0,110 L110,110 Z"; 

    // --- 2. 初始化设置：计算 Mask 的位置和比例 ---
    const logoContainer = document.querySelector(".logo-container");
    const logoMask = document.getElementById("logoMask");
    const svgOverlay = document.querySelector(".overlay");

    // 设置 SVG Path
    logoMask.setAttribute("d", logoData);

    // 获取尺寸并居中 SVG Mask
    // 这段逻辑保留自 Experiment 452，用于确保"洞"正好在屏幕中间
    const logoDimensions = logoContainer.getBoundingClientRect();
    const logoBoundingBox = logoMask.getBBox();

    const scaleX = logoDimensions.width / logoBoundingBox.width;
    const scaleY = logoDimensions.height / logoBoundingBox.height;
    const scale = Math.min(scaleX, scaleY); // 保持比例

    // 计算居中所需的偏移量
    const tx = logoDimensions.left + (logoDimensions.width - logoBoundingBox.width * scale) / 2 - logoBoundingBox.x * scale;
    const ty = logoDimensions.top + (logoDimensions.height - logoBoundingBox.height * scale) / 2 - logoBoundingBox.y * scale;

    // 应用 Transform 到 Mask Path
    logoMask.setAttribute("transform", `translate(${tx}, ${ty}) scale(${scale})`);


    // --- 3. 创建主时间线 ---
    const heroTimeline = gsap.timeline({
        scrollTrigger: {
            trigger: ".hero-section",
            start: "top top",
            end: "+=300%", // 滚动距离设长一点，让动画更顺滑
            pin: true,     // 固定住
            scrub: 1,      // 平滑滚动
            // markers: true // 调试用
        }
    });

    // --- 4. 动画编排 ---
    
    // 4.0 初始状态设置 (GSAP Set)
    // 遮罩层一开始要非常大 (Zoom In 状态)，然后缩小回 1 (Zoom Out)
    // 或者反过来：如果你想"穿过"洞口，遮罩层一开始是 Scale 1，然后放大到极大(穿过去)
    // 原代码逻辑是：Overlay Scale 从 350 -> 1 (缩小)。这意味着一开始我们在洞里，看到的是白色，然后缩小看到黑框。
    
    // *修正逻辑以适应 GTA 风格*：
    // 我们希望一开始看到的是通过"Logo形状的洞"看到后面的图，然后洞变大直至消失。
    // 这意味着 Overlay (黑色遮罩) 应该从 scale: 1 (正常遮挡) -> scale: 50 (放大直到黑边看不见)
    
    // 这里我们保留 Experiment 452 的“缩小”逻辑，但反向思考：
    // 它的逻辑是 "Logo Reveal"，即黑色盖住，中间透出。
    
    const initialOverlayScale = 45; // 放大倍数

    // 设置遮罩初始状态：极大，以此模拟我们在穿过它
    gsap.set(svgOverlay, { scale: initialOverlayScale, opacity: 1 });
    
    // 设置图片层初始状态：稍微放大，防止缩小后留白
    gsap.set(".background-layer img", { scale: 1.2 });
    gsap.set(".foreground-layer img", { scale: 1.2 });


    // === 步骤 A: 遮罩层动画 (Zoom Effect) ===
    // 这是一个指数级缩小的过程，模拟相机拉远
    heroTimeline.to(svgOverlay, {
        scale: 1,         // 缩回到正常大小，露出完整的黑色遮罩和中间的洞
        ease: "power3.inOut", // 这种缓动能模拟相机变焦感
        duration: 5       // 占据时间线的一大部分
    }, 0); // 从时间 0 开始


    // === 步骤 B: 图片视差动画 (与遮罩同时进行) ===
    
    // 背景层：稍微移动，制造深度
    heroTimeline.to(".background-layer img", {
        yPercent: -5,
        scale: 1,       // 从 1.3 缩回 1
        ease: "none",
        duration: 5
    }, 0);

    // 中景 Logo：移动稍快
    heroTimeline.to(".midground-layer img", {
        yPercent: -30,
        scale: 0.5,
        opacity: 0.5,   // 慢慢变淡
        ease: "none",
        duration: 3.5
    }, 0);

    // 前景层：移动最快
    heroTimeline.to(".foreground-layer img", {
        yPercent: -5,
        scale: 1,
        opacity: 0,
        ease: "none",
        duration: 5
    }, 0);


    // === 步骤 C: 文字揭示动画 (最后阶段) ===
    // 当遮罩缩小基本完成时，文字出现
    // 原代码使用 linear-gradient 和 background-position 实现流光效果
    
    // 设定动画开始时间点：当遮罩缩小基本完成时 (3.5秒处)
    const revealTime = 3.5;

    // 1. 顶部导航栏从上滑入
    heroTimeline.to(".site-nav", {
        y: 0,            // 回到原位
        opacity: 1,      // 显示
        duration: 1,
        ease: "power3.out"
    }, revealTime);

    // 2. 主内容区域 (标题、按钮等) 逐个向上浮现 (Stagger效果)
    // 我们选择 .content-wrapper 下的所有直接子元素
    heroTimeline.to(".content-wrapper > *", {
        y: 0,            // 回到原位
        opacity: 1,      // 显示
        duration: 1,
        stagger: 0.15,   // 每个元素间隔 0.15秒 出现
        ease: "power3.out"
    }, revealTime);

    // 3. 中景 Logo 动画 (保持原有的淡出/缩小逻辑，或者根据新设计移除)
    // 如果不想让原来的大 Logo 干扰新文字，可以把它淡出得更彻底
    heroTimeline.to(".midground-layer img", {
        scale: 0.22,
        opacity: 1,  // 修改：完全淡出，以免挡住文字
        ease: "none",
        duration: 2
    }, 3);

    // 4. 遮罩层最终彻底消失 (防止变黑时还有遮挡)
    heroTimeline.to(svgOverlay, { opacity: 0, duration: 0.5 }, 4);
});