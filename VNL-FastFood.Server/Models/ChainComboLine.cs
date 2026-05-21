using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace VNL_FastFood.Server.Models
{
    public class ChainComboLine
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.Identity)]
        public int ChainComboLineID { get; set; }

        public int ChainComboID { get; set; }

        public int MasterMenuItemID { get; set; }

        public int SortOrder { get; set; }

        [ForeignKey(nameof(ChainComboID))]
        public ChainCombo? Combo { get; set; }
    }
}
