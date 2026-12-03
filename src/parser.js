const parseBlocks = (md)=>{
    const result = md
    .trim()
    .split(/\n\s*\n/)
    .filter((block)=>{
        return block.trim() !== '';
    })
    .map((block)=>{
        return {
            type: 'paragraph',
            text: block.replace(/\n/g, " ")
        }
    });

    return result;
};

export { parseBlocks };