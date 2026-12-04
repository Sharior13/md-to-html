const parseBlocks = (md)=>{
    const blocks = [];
    let paragraphLines = [];

    //helper function to push collected paragraph to blocks
    const flush = ()=>{
        if(paragraphLines.length > 0){
            blocks.push({
                type: 'paragraph',
                text: paragraphLines.join(" ")
            });
            paragraphLines = [];
        }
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
        else{
            paragraphLines.push(line);
        }
    }

    flush();

    return blocks;
};

export { parseBlocks };