//escape html
const escapeHtml = (text)=>{
    return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
};

//rendering helper functions
const renderParagraph = (block)=>{
    return `<p>${escapeHtml(block.text)}</p>`;
};
const renderHeading = (block)=>{
    return `<h${block.level}>${escapeHtml(block.text)}</h${block.level}>`;
};
const renderBlockquote = (block)=>{
    return `<blockquote><p>${escapeHtml(block.text)}</p></blockquote>`;
};
const renderList = (block)=>{
    const tag = block.ordered ? "ol": "ul";
    const items = block.items.map((item)=>{
        return `<li>${escapeHtml(item)}</li>`;
    }).join("");
    return `<${tag}>${items}</${tag}>`;
};
const renderCode = (block)=>{
    const cls = block.lang? ` class="language-${escapeHtml(block.lang)}"`: "";
    return `<pre><code${cls}>${escapeHtml(block.text)}</code></pre>`;
};

const renderBlocks = (blocks)=>{
    return blocks.map((block)=>{
        switch(block.type){
            case 'paragraph':
                return renderParagraph(block);
            case 'heading':
                return renderHeading(block);
            case 'blockquote':
                return renderBlockquote(block);
            case 'hr':
                return "<hr>";
            case 'list':
                return renderList(block);
            case 'code':
                return renderCode(block);
            default:
                throw new Error(`Unknown block type: ${block.type}`);
        }
    }).join("\n");
};

export { renderBlocks };