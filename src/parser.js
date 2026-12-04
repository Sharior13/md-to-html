const parseBlocks = (md)=>{
    const blocks = [];
    let paragraphLines = [];
    let quoteLines = [];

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
    const flush = ()=>{
        flushParagraph();
        flushBlockquote();
    };

    //main loop, visit the array line by line
    for(const line of md.split('\n')){

        //finish a paragraph if a blank line appears
        if(line.trim() === ""){
            flush();
            continue;
        }

        //check for headings
        let level = 0;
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
            let text = line.slice(1);
            if(text.startsWith(' ')){
                text = text.slice(1);
            }
            quoteLines.push(text);
        }
        //treat as a paragraph if nothing special
        else{
            flushBlockquote();
            paragraphLines.push(line);
        }
    }

    flush();

    return blocks;
};

export { parseBlocks };