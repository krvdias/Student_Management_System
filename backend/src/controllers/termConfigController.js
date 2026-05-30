const TermConfig = require('../model/TermConfigModel');
const Class = require('../model/ClassModel');

const termConfigController = {
    async addTermConfig(req, res) {
        try {
            const { class_id, terms_count, term_1_start, term_1_end, term_2_start, term_2_end, term_3_start, term_3_end } = req.body;

            if (!class_id || !terms_count) {
                return res.status(400).json({ message: "Class and Terms Count are required." });
            }

            const existingConfig = await TermConfig.findOne({ where: { class_id } });
            if (existingConfig) {
                return res.status(409).json({ message: "Term configuration already exists for this class." });
            }

            const termConfig = await TermConfig.create({
                class_id,
                terms_count,
                term_1_start,
                term_1_end,
                term_2_start,
                term_2_end,
                term_3_start,
                term_3_end
            });

            return res.status(201).json({
                success: true,
                message: "Term configuration added successfully",
                data: termConfig
            });
        } catch (error) {
            console.error("Error adding term config:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    },

    async getTermConfigs(req, res) {
        try {
            const { searchTerm } = req.body;
            let classCondition = {};

            if (searchTerm && searchTerm.trim() !== "") {
                classCondition = { name: { $like: `%${searchTerm}%` } }; // Assuming you might use this or something similar
            }

            const termConfigs = await TermConfig.findAll({
                include: [{
                    model: Class,
                    as: 'classTermConfig',
                    attributes: ['id', 'name'],
                    where: Object.keys(classCondition).length > 0 ? classCondition : undefined
                }],
                order: [['createdAt', 'DESC']]
            });

            return res.status(200).json({
                success: true,
                data: termConfigs
            });
        } catch (error) {
            console.error("Error fetching term configs:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    },

    async editTermConfig(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;

            const existingConfig = await TermConfig.findByPk(id);
            if (!existingConfig) {
                return res.status(404).json({ message: "Term configuration not found" });
            }

            if (updateData.class_id && updateData.class_id !== existingConfig.class_id) {
                const classExists = await TermConfig.findOne({ where: { class_id: updateData.class_id } });
                if (classExists) {
                    return res.status(409).json({ message: "Term configuration already exists for this class." });
                }
            }

            await TermConfig.update(updateData, { where: { id } });
            
            const updatedConfig = await TermConfig.findByPk(id);

            return res.status(200).json({
                success: true,
                message: "Term configuration updated successfully",
                data: updatedConfig
            });
        } catch (error) {
            console.error("Error editing term config:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    },

    async deleteTermConfig(req, res) {
        try {
            const { id } = req.params;
            
            const existingConfig = await TermConfig.findByPk(id);
            if (!existingConfig) {
                return res.status(404).json({ message: "Term configuration not found" });
            }

            await TermConfig.destroy({ where: { id } });

            return res.status(200).json({
                success: true,
                message: "Term configuration deleted successfully"
            });
        } catch (error) {
            console.error("Error deleting term config:", error);
            return res.status(500).json({ message: "Internal server error" });
        }
    }
};

module.exports = termConfigController;
