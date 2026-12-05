const parseBlocks = (md)=>{
    const blocks = [];
    let paragraphLines = [];
    let quoteLines = [];
    let listItems = [];
    let isListOrdered = false;
    let codeLines = [];
    let isCode = false;
    let codeLang = null;

    //helper function to push collected lines to blocks
    //flush paragraphs
    const flushParagraph = ()=>{
        if(paragraphLines.length > 0){
            blocks.push({
                type: 'paragraph',
                text: paragraphLines.join(" ")
            });
            paragraphLines = [];
        }
    };
    //flush blockquotes
    const flushBlockquote = ()=>{
        if(quoteLines.length > 0){
            blocks.push({
                type: 'blockquote',
                text: quoteLines.join(' ')
            });
            quoteLines = [];
        }
    };
    //const flush list items
    const flushList = ()=>{
        if(listItems.length > 0){
            blocks.push({
                type: 'list',
                ordered: isListOrdered,
                items: listItems
            });
            listItems = [];
        }
    };
    //flush code
    const flushCode = ()=>{
        blocks.push({
            type: 'code',
            lang: codeLang || null,
            text: codeLines.join('\n')
        });
        codeLines = [];
    };
    const flush = ()=>{
        flushParagraph();
        flushBlockquote();
        flushList();
    };

    //parse list
    const parseListMarker = (line)=>{
        //for unordered lists
        if(line.startsWith('- ') || line.startsWith('* ')){
            return {
                ordered: false,
                text: line.slice(2)
            };
        }

        //for ordered lists
        let i = 0;
        while(i < line.length && line[i] >= "0" && line[i] <= "9"){
            i++;
        }

        if(i > 0 && line.startsWith(". ", i)){
            return {
                ordered: true,
                text: line.slice(i+2)
            };
        }

        //if not a list item
        return null;
    };

    //main loop, visit the array line by line
    for(const line of md.split('\n')){

        //check for code
        if(line.startsWith('```') && !isCode){
            flush();
            isCode = true;
            codeLang = line.slice(3).trim();
            continue;
        }
        if(isCode){
            if(line.trim() === '```'){
                isCode = false;
                flushCode();
                continue;
            }
            codeLines.push(line);
            continue;
        }

        //finish a paragraph if a blank line appears
        if(line.trim() === ""){
            flush();
            continue;
        }
        
        let level = 0;
        let item = parseListMarker(line);

        //check for headings
        //count leading #s
        while(level < 6 && line[level] === "#"){
            level++;
        }
        //check for space to confirm its really a header
        if(level > 0 && line[level] === " "){
            //push any collected paragraphs first before pushing heading
            flush();
            blocks.push({
                type: "heading",
                level,
                text: line.slice(level+1)
            });
        }
        //horizontal bar
        else if(line.trim() === '---'){
            flush();
            blocks.push({
                type: 'hr',
            });
        }
        //blockquote
        else if(line.startsWith('>')){
            flushParagraph();
            flushList();
            let text = line.slice(1);
            if(text.startsWith(' ')){
                text = text.slice(1);
            }
            quoteLines.push(text);
        }
        //list item
        else if(item !== null){
            flushParagraph();
            flushBlockquote();
            //check for last list and clear if its new list
            if(listItems.length > 0 && isListOrdered !== item.ordered){
                flushList();
            }
            //update ordered flag
            isListOrdered = item.ordered;
            listItems.push(item.text);

        }
        //treat as a paragraph if nothing special
        else{
            flushBlockquote();
            flushList();
            paragraphLines.push(line);
        }
    }

    //handle unclosed code fence
    if(isCode){
        flushCode();
    }

    flush();

    return blocks;
};

export { parseBlocks };